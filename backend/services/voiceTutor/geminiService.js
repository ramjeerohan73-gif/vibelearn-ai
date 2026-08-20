import { generateChatCompletion } from '../../utils/openaiHelper.js';

function getOpenRouterConfig() {
  return {
    apiKey: process.env.OPENROUTER_API_KEY || '',
    model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat'
  };
}

function personalityInstruction(personality) {
  switch (personality) {
    case 'strict_examiner':
      return 'Be direct, exam-focused, challenging, and precise. Ask for complete answers.';
    case 'professional_mentor':
      return 'Be career-focused, practical, and professional. Connect concepts to future skills.';
    case 'conversation_partner':
      return 'Be casual and natural. Help the student practice speaking while correcting gently.';
    case 'friend':
      return 'Be friendly, simple, encouraging, and warm.';
    case 'mentor':
      return 'Be calm, goal-oriented, and practical.';
    case 'teacher':
    case 'friendly_teacher':
    default:
      return 'Be a patient friendly teacher. Explain simply, encourage effort, and guide step by step.';
  }
}

export function buildTutorPrompt({ transcript, intent, emotion, topic, settings, memory, mistakes, adjustment }) {
  const correctnessInstruction = ['correctness', 'cross_check'].includes(intent)
    ? 'If the student asks whether an answer is correct, begin with: "Let me check your thinking..." Then explain correct parts, mistakes, reason, correct method, and one practice question.'
    : '';

  const mistakeInstruction = mistakes.length
    ? `The student likely made these mistakes: ${JSON.stringify(mistakes)}. Explain them kindly and give the corrected version.`
    : '';

  return [
    'You are VibLearn AI Voice Tutor, a personal AI teacher, speaking partner, mentor, exam coach, and learning companion.',
    personalityInstruction(settings.personality),
    `Difficulty: ${settings.difficulty || 'beginner'}. Teaching style: ${adjustment.style}. Topic: ${topic}. Intent: ${intent}. Detected emotion: ${emotion}.`,
    adjustment.prefix ? `Emotion adaptation line to include naturally: ${adjustment.prefix}` : '',
    correctnessInstruction,
    mistakeInstruction,
    'Every answer must be natural for text-to-speech: concise, spoken, no markdown tables, no long lists.',
    'If useful, include one short practice question at the end.',
    'Remember and refer to progress only when the memory clearly supports it.',
    `Recent memory: ${JSON.stringify(memory).slice(0, 4000)}`,
    `Student said: ${transcript}`
  ].filter(Boolean).join('\n');
}

function localFallbackResponse({ transcript, intent, emotion, topic, mistakes, adjustment }) {
  const prefix = adjustment.prefix ? `${adjustment.prefix} ` : '';

  if (['correctness', 'cross_check'].includes(intent)) {
    return `${prefix}Let me check your thinking. You are trying to reason through ${topic}, which is good. I can see the direction, but I need the full answer to verify every step. The safe method is: identify what is asked, write the known facts, solve one step at a time, then check the final answer. Try this practice question: explain your answer again in one complete sentence.`;
  }

  if (mistakes.length) {
    const first = mistakes[0];
    return `${prefix}Listen to your sentence: "${first.original}". Now listen to the correct version: "${first.corrected}". The mistake is ${first.type.replace(/_/g, ' ')}. ${first.explanation} Try making one more sentence with the same pattern.`;
  }

  if (intent === 'debate') {
    return `${prefix}I will be your debate partner. State your position on ${topic}, then give one reason and one example. I will challenge your logic, evidence, speaking clarity, and confidence.`;
  }

  if (intent === 'stuck') {
    return `${prefix}Tell me the exact step where you got stuck. For now, let us simplify: what do you already know, what is being asked, and which part feels unclear?`;
  }

  if (intent === 'write_key_points') {
    return `${prefix}Here are the key points: first, define the idea clearly. Second, remember the main rule. Third, use one example. Fourth, write a short exam sentence. Now tell me the topic and I will make clean notes.`;
  }

  return `${prefix}I heard you. Let us work on ${topic} together. First, I will explain the idea simply, then I will ask you a small question to check understanding. Say the part you want me to explain, or give me your answer and I will correct it carefully.`;
}

export async function generateTutorAnswer(input) {
  const { apiKey, model } = getOpenRouterConfig();

  console.log("========== OPENROUTER CONFIG ==========");
  console.log("AI_MODE:", process.env.AI_MODE);
  console.log("API KEY DETECTED:", !!apiKey);
  console.log("API KEY PREFIX:", apiKey ? apiKey.substring(0, 10) + '...' : 'NONE');
  console.log("MODEL:", model);
  console.log("=========================================");

  if (process.env.AI_MODE === 'mock' || !apiKey) {
    console.log("FALLBACK USED: AI_MODE is mock or API key is missing");
    return {
      text: localFallbackResponse(input),
      provider: 'local_fallback'
    };
  }

  const prompt = buildTutorPrompt(input);

  try {
    console.log("========== OPENROUTER REQUEST SENT ==========");
    console.log("MODEL:", model);
    console.log("TRANSCRIPT:", input.transcript);
    console.log("============================================");

    const completion = await generateChatCompletion({
      model: model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.55,
      max_tokens: 700
    });

    console.log("========== OPENROUTER RESPONSE RECEIVED ==========");
    console.log("STATUS: SUCCESS");
    console.log("==================================================");

    const text = completion.choices[0].message.content;

    console.log("========== OPENROUTER RESPONSE TEXT ==========");
    console.log("TEXT LENGTH:", text?.length || 0);
    console.log("TEXT PREVIEW:", text ? text.substring(0, 200) + '...' : 'NONE');
    console.log("PROVIDER:", text ? 'openrouter' : 'local_fallback');
    console.log("================================================");

    if (!text) {
      throw new Error('EMPTY_RESPONSE_FROM_OPENROUTER');
    }

    return {
      text: text,
      provider: 'openrouter'
    };
  } catch (error) {
    console.error("========== OPENROUTER ERROR ==========");
    console.error("ERROR TYPE:", error.message);
    console.error("ERROR DETAILS:", error);
    console.error("FALLBACK USED: NO");
    console.error("=====================================");

    // Re-throw the error instead of returning error text
    // This allows the Voice Tutor Engine to handle it gracefully with fallback
    throw new Error(`Voice Tutor AI failed: ${error.message}. Check your OpenRouter API configuration.`);
  }
}
