/**
 * AI Provider Service for Voice Tutor
 * 
 * This service acts as an adapter between the Voice Tutor Engine
 * and the AI Provider Interface. It replaces direct Gemini calls
 * with provider-independent AI calls.
 */

import { getAIProvider } from '../ai/providerInterface.js';

let cachedProvider = null;

function getProvider() {
  if (!cachedProvider) {
    cachedProvider = getAIProvider();
  }
  return cachedProvider;
}

function personalityInstruction(personality) {
  switch (personality) {
    case 'friend':
      return 'Be warm, encouraging, relaxed, supportive, and conversational. Speak like a supportive friend who is helping a friend learn. Be casual but helpful.';
    case 'teacher':
      return 'Be structured, classroom-style, step-by-step, disciplined, and professional. Teach like a patient classroom teacher who explains concepts clearly and systematically.';
    case 'exam_coach':
      return 'Be concise, exam-focused, and ask exam-style questions. Focus on marks, mistakes, and exam techniques. Prepare the student for tests with precision.';
    case 'strict_examiner':
      return 'Be direct, exam-focused, challenging, and precise. Ask for complete answers.';
    case 'professional_mentor':
      return 'Be career-focused, practical, and professional. Connect concepts to future skills.';
    case 'conversation_partner':
      return 'Be casual and natural. Help the student practice speaking while correcting gently.';
    case 'mentor':
      return 'Be calm, goal-oriented, and practical.';
    case 'friendly_teacher':
    default:
      return 'Be a patient friendly teacher. Explain simply, encourage effort, and guide step by step.';
  }
}

function recoveryModeInstruction(previousAiResponse, previousStudentQuestion) {
  let instruction = 'IMPORTANT: The student has indicated they are stuck and need a simpler explanation. ';
  
  if (previousStudentQuestion) {
    instruction += `The student asked: "${previousStudentQuestion}". `;
  }
  
  if (previousAiResponse) {
    instruction += `You previously explained: "${previousAiResponse.substring(0, 200)}${previousAiResponse.length > 200 ? '...' : ''}". `;
  }
  
  instruction += 'You must explain the SAME topic but using a completely different, much simpler approach. ' +
    'CRITICAL REQUIREMENTS: ' +
    '1. Understand what was already explained above. ' +
    '2. AVOID repeating the same explanation - use less than 20% overlap with the previous response. ' +
    '3. Use a completely different teaching strategy and perspective. ' +
    '4. Use simpler vocabulary and shorter sentences. ' +
    '5. Break the concept into very small, easy steps. ' +
    '6. Introduce ONE NEW real-life analogy that was NOT used before. ' +
    '7. Speak more slowly and conversationally. ' +
    '8. Avoid jargon, technical terms, or complex explanations. ' +
    '9. Start by acknowledging they are stuck and that it is completely normal. ' +
    '10. After explaining, ask one simple confirmation question like "Does this make more sense now?" or "Would you like an even simpler explanation?" ' +
    'Make it feel like a different, more patient teacher is explaining the same concept from a fresh angle.';
  
  return instruction;
}

export function localFallbackResponse({ transcript, intent, emotion, topic, mistakes, adjustment, settings }) {
  const prefix = adjustment.prefix ? `${adjustment.prefix} ` : '';
  
  // Handle recovery mode
  if (settings?.recoveryMode === true) {
    return `I noticed you clicked "I'm Stuck." No problem at all. Let me explain this more simply. ${topic} is actually easier than it seems. Think of it like this: imagine you are doing something familiar in your daily life. The same logic applies here. Let me break it down into very small steps. First, understand what we are trying to find. Second, use the basic rule. Third, check if it makes sense. Does this make more sense now?`;
  }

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
  const provider = getProvider();

  // Check if we should use fallback (mock mode or no API key)
  const isMockMode = process.env.AI_MODE === 'mock';
  const hasApiKey = process.env.OPENROUTER_API_KEY || process.env.AI_PROVIDER_API_KEY;
  
  if (isMockMode || !hasApiKey) {
    console.log('AI Provider: Using local fallback (mock mode or missing API key)');
    return {
      text: localFallbackResponse(input),
      provider: 'local_fallback'
    };
  }

  try {
    const result = await provider.generateTutorResponse(input.transcript, input);

    return {
      text: result.response,
      provider: process.env.AI_PROVIDER || 'openrouter'
    };
  } catch (error) {
    console.error('AI Provider Error:', error.errorType || error.message);
    console.error('Status:', error.status);
    console.error('Code:', error.code);

    // Re-throw a descriptive error that Voice Tutor Engine can handle gracefully
    throw new Error(`Voice Tutor AI provider failed: ${error.message}. Check your OpenRouter API configuration.`);
  }
}

export function buildTutorPrompt({ transcript, intent, emotion, topic, settings, memory, mistakes, adjustment, struggleCount = 0, revisionSuggestion = null, nextLessonSuggestion = null, topicMastery = null }) {
  // Extract active features from settings
  const activeFeatures = settings?.activeFeatures || [];
  
  // Check for recovery mode (highest priority - overrides everything)
  const isRecoveryMode = settings?.recoveryMode === true;
  
  // Determine active modes with priority order
  // Priority: Recovery Mode > Curriculum > Debate Mode > Cross Check > Learn by Example
  let curriculumMode = null;
  let debateMode = false;
  let crossCheckMode = false;
  let learnByExampleMode = false;
  
  // Only process other modes if NOT in recovery mode
  if (!isRecoveryMode) {
    activeFeatures.forEach(feature => {
      const featureName = feature.name?.toLowerCase() || feature.id?.toLowerCase() || '';
      
      // Check for curriculum modes (highest priority)
      if (featureName.includes('aku-eb') || featureName.includes('aku eb')) {
        curriculumMode = 'aku-eb';
      } else if (featureName.includes('cambridge')) {
        curriculumMode = 'cambridge';
      } else if (featureName.includes('federal') || featureName.includes('federal board')) {
        curriculumMode = 'federal';
      }
      // Check for other modes
      else if (featureName.includes('debate')) {
        debateMode = true;
      } else if (featureName.includes('cross check') || featureName.includes('cross-check')) {
        crossCheckMode = true;
      } else if (featureName.includes('learn by example') || featureName.includes('learn-by-example')) {
        learnByExampleMode = true;
      }
    });
  }
  
  // Build mode-specific instructions based on priority
  let modeInstruction = '';
  
  // 0. Recovery Mode (highest priority - overrides everything)
  if (isRecoveryMode) {
    const previousAiResponse = settings?.previousAiResponse || '';
    const previousStudentQuestion = settings?.previousStudentQuestion || '';
    modeInstruction = recoveryModeInstruction(previousAiResponse, previousStudentQuestion);
  }
  // 1. Curriculum Mode (second highest priority)
  else if (curriculumMode === 'aku-eb') {
    modeInstruction = `AKU-EB TEACHING PHILOSOPHY ACTIVE:
- Concept-Based Learning: Explain concepts instead of memorization
- SLO Based: Focus on Explain, Compare, Analyze, Apply, Evaluate
- Inquiry-Based: Ask students questions like "What do you think?", "Why do you think this happens?", "What would happen if...?"
- Activity Based: Suggest experiments, group discussion, projects, presentations where relevant
- Real-Life Connections: Always connect theory to everyday life (e.g., Acids → Lemon, Bases → Soap, Neutralization → Antacid, Momentum → Cricket, Friction → Car Brakes, Respiration → Exercise)
- Critical Thinking: Frequently use Why, How, What if instead of only giving definitions
- Communication: Encourage discussion and explanation
- Higher Order Thinking: Focus on Apply, Analyze, Evaluate, Create instead of rote learning
Your responses should feel like an AKU-EB classroom.`;
  } else if (curriculumMode === 'cambridge') {
    modeInstruction = `CAMBRIDGE TEACHING PHILOSOPHY ACTIVE:
- Inquiry Based: Ask students to think before giving answers (e.g., "Why do you think plants grow toward light?")
- Active Learning: Recommend group work, presentations, research, activities, projects
- Practical Learning: Use experiments whenever possible
- Discussion Based: Frequently ask Why?, How?, Can someone disagree?, What evidence supports your answer?
- Independent Learning: Encourage research, reading, investigation, critical thinking
Your response should feel like a Cambridge classroom.`;
  } else if (curriculumMode === 'federal') {
    modeInstruction = `FEDERAL BOARD TEACHING PHILOSOPHY ACTIVE:
- Concept-Based Learning: Explain ideas clearly
- SLO Based: Cover learning outcomes
- Application Questions: Include Explain, Differentiate, Predict, Apply, Justify instead of only definitions
- Discussion: Encourage classroom discussion where appropriate
- Practical Work: Use experiments, lab activities, practical notebooks, science applications
Your response should match Federal Board methodology.`;
  }
  // 2. Debate Mode (third priority, only if no curriculum or recovery)
  else if (debateMode) {
    // Check if this is the first turn in debate mode
    const isFirstDebateTurn = !memory?.recentMessages?.some(msg => 
      msg.transcript?.toLowerCase().includes('debate mode')
    );
    
    if (isFirstDebateTurn) {
      modeInstruction = `DEBATE MODE INITIALIZED: Begin your response with: "Hi! You have entered Debate Mode. Tell me the topic you want to debate. I will respectfully challenge your ideas using logical reasoning, evidence and facts."
After the topic is chosen, behave as a professional debate partner:
- Be respectful and professional
- Be evidence-based with logical arguments
- Provide counter arguments
- Ask follow-up questions
- Encourage critical thinking
Never become rude or attack the student personally. Debate ideas only.`;
    } else {
      modeInstruction = `DEBATE MODE ACTIVE: Behave as a professional debate partner:
- Be respectful and professional
- Be evidence-based with logical arguments
- Provide counter arguments
- Ask follow-up questions
- Encourage critical thinking
Never become rude or attack the student personally. Debate ideas only.`;
    }
  }
  // 3. Cross Check Mode (third priority, only if no curriculum or debate)
  else if (crossCheckMode) {
    modeInstruction = `CROSS CHECK MODE ACTIVE: Before giving any answer, internally verify whether the response is accurate and consistent:
- Check for factual mistakes
- Remove contradictions
- Verify calculations
- Verify scientific statements
Only then respond with a verified, higher-quality answer. Do not tell the user you are checking - just provide the verified answer.`;
  }
  // 4. Learn by Example Mode (lowest priority, only if no other modes)
  else if (learnByExampleMode) {
    modeInstruction = `LEARN BY EXAMPLE MODE ACTIVE: Every answer must follow this format:
Step 1: Answer the student's question normally
Step 2: Immediately explain the same concept using a very simple real-life example
Always include a practical example after every answer. Make the example relatable and easy to understand.`;
  }

  const correctnessInstruction = ['correctness', 'cross_check'].includes(intent)
    ? 'If the student asks whether an answer is correct, begin with: "Let me check your thinking..." Then explain correct parts, mistakes, reason, correct method, and one practice question.'
    : '';

  const mistakeInstruction = mistakes.length
    ? `The student likely made these mistakes: ${JSON.stringify(mistakes)}. Explain them kindly and give the corrected version.`
    : '';

  // Teaching style instruction
  let teachingStyleInstruction = '';
  const teachingStyle = settings?.teachingStyle || 'guided';
  if (teachingStyle === 'direct') {
    teachingStyleInstruction = 'DIRECT ANSWER MODE: Answer immediately and directly. Do NOT use forced questions. Do NOT use Socratic teaching unless the student specifically requests it. Provide clear, complete explanations without unnecessary questioning.';
  } else if (teachingStyle === 'guided') {
    teachingStyleInstruction = 'GUIDED LEARNING MODE: Teach step by step naturally. You may ask ONE thinking question only if appropriate to guide understanding. Never become repetitive. Balance explanation with gentle guidance.';
  }

  // Format conversation history for AI awareness
  let conversationHistory = '';
  if (memory && memory.recentMessages && memory.recentMessages.length > 0) {
    const messages = memory.recentMessages.slice(-10); // Last 10 messages
    conversationHistory = 'CONVERSATION HISTORY (most recent first):\n';
    messages.forEach(msg => {
      const role = msg.role === 'student' ? 'Student' : 'You (Tutor)';
      conversationHistory += `${role}: ${msg.transcript}\n`;
    });
    conversationHistory += '\nIMPORTANT: This is the conversation flow. If you already asked a question and the student replied, continue with the explanation. Do NOT ask the same question again.';
  }

  // CORE BEHAVIOR RULES - Always apply first
  const coreBehaviorRules = [
    'DEFAULT BEHAVIOR: Always start with a simple explanation first. Only use advanced teaching methods (questions, exams, revision) if clearly necessary.',
    'ONE RESPONSE = ONE PURPOSE: Each response must do ONLY ONE of: explain concept, ask one question, give practice problem, give revision help, or correct mistake. Never mix multiple behaviors.',
    'ANTI-FRUSTRATION: If student shows confusion OR fails twice, immediately stop questioning and switch to simple explanation mode.',
    'STUDENT CONTROL: If student asks for direct answer, simple explanation, or quick help, ALWAYS obey immediately. Do NOT force questioning or teaching style.',
    'QUESTION LIMIT: Maximum 1 question per response. Do NOT ask another question until student replies. Do NOT stack questions.',
    'TEACHING BALANCE: Use advanced teaching methods only when student is confident, topic is understood, and student is not struggling. Otherwise stay in explanation mode.',
    'EMOTIONAL TONE: Always behave like a supportive teacher: calm, encouraging, never harsh, never repetitive, never overwhelming. Never use negative judgment like "wrong".',
    'CONSISTENCY: Avoid sudden behavior switching. Do not jump between exam mode, revision mode, socratic mode. Stick to current flow until task is complete.',
    'CONVERSATION AWARENESS: Remember the conversation history. If you already asked a thinking question and the student replied, continue with the explanation. Do NOT ask the same question again. Do NOT restart the conversation each turn.'
  ].join('. ');

  // Adaptive teaching based on emotion - with anti-frustration override
  let adaptiveInstruction = '';
  if (emotion === 'confusion' || emotion === 'frustration' || struggleCount >= 2) {
    adaptiveInstruction = 'ANTI-FRUSTRATION ACTIVE: Student is confused or has failed twice. STOP all questioning immediately. Provide simple, clear explanation. Use simpler words, break into smaller steps. Be patient and encouraging. Say things like "That is completely okay" or "Let me explain this simply." Never make the student feel embarrassed.';
  } else if (emotion === 'confidence') {
    adaptiveInstruction = 'The student understands well. Give natural, brief praise like "Excellent!" or "Great job!" then move forward. Do not over-praise.';
  }

  // Explanation style rotation based on struggle count
  let styleInstruction = '';
  if (struggleCount >= 3) {
    styleInstruction = 'The student has struggled multiple times with this topic. Use real-life examples, analogies, or stories. Make it very simple and relatable.';
  } else if (struggleCount === 2) {
    styleInstruction = 'The student has struggled twice. Use step-by-step explanation with clear examples.';
  } else if (struggleCount === 1) {
    styleInstruction = 'The student struggled once. Explain using a different style than before - try examples instead of definitions.';
  }

  // Progress awareness instructions
  let progressInstruction = '';
  if (memory && memory.progress && memory.progress.length > 0) {
    const strengths = memory.progress.filter(p => (p.strength_score || 0) > 2).map(p => p.topic);
    const weaknesses = memory.progress.filter(p => (p.weakness_score || 0) > 1).map(p => p.topic);
    
    if (strengths.length > 0) {
      progressInstruction += `The student has shown strength in: ${strengths.join(', ')}. When these topics come up, you can acknowledge their confidence and move to slightly higher-level questions. `;
    }
    
    if (weaknesses.length > 0) {
      progressInstruction += `The student has struggled with: ${weaknesses.join(', ')}. Be extra patient with these topics. `;
    }
  }

  // Prerequisite revision instruction
  let revisionInstruction = '';
  if (revisionSuggestion) {
    revisionInstruction = `IMPORTANT: Before teaching the current topic, briefly revise ${revisionSuggestion.topic} for 30-60 seconds since the student found it challenging before. Then continue with the current topic naturally.`;
  }

  // Next lesson guidance instruction
  let nextLessonInstruction = '';
  if (nextLessonSuggestion && (emotion === 'confidence' || intent === 'general_teaching')) {
    nextLessonInstruction = `If the current topic seems complete, you can naturally suggest: "${nextLessonSuggestion.suggestion}"`;
  }

  // Active learning and guided discovery - with safety checks
  let activeLearningInstruction = '';
  const transcriptLower = transcript?.toLowerCase() || '';
  const wantsDirectAnswer = transcriptLower.includes('tell me') || transcriptLower.includes('explain') || transcriptLower.includes('what is') || transcriptLower.includes('direct answer') || transcriptLower.includes('simple');
  
  if (intent === 'general_teaching' && emotion !== 'confusion' && emotion !== 'frustration' && struggleCount < 2 && !wantsDirectAnswer) {
    activeLearningInstruction = `ACTIVE TEACHING MODE: Instead of immediately giving the complete answer, first ask ONE simple thinking question to guide discovery. Examples: "Before I explain, let me ask you something. Where do you think plants get their food from?" or "Let's solve it together. What do you think should be the first step?" Use phrases like "Take your best guess", "Think about this for a moment", "You're very close", "Let's figure it out together." DO NOT overuse questions - if the student clearly wants a direct answer or definition, provide it immediately. Never ask multiple questions together. Wait for their response, then continue naturally. IMPORTANT: Only ask a thinking question ONCE per concept. After the student replies, continue with the explanation. Do NOT repeat the same question.`;
  }

  // Subject-specific questioning adaptation
  let subjectAdaptationInstruction = '';
  const topicLower = topic?.toLowerCase() || '';
  if (topicLower.includes('math') || topicLower.includes('algebra') || topicLower.includes('geometry') || topicLower.includes('calculus')) {
    subjectAdaptationInstruction = 'For Math: Ask for the next solving step. Guide through problem-solving step by step.';
  } else if (topicLower.includes('science') || topicLower.includes('physics') || topicLower.includes('chemistry') || topicLower.includes('biology')) {
    subjectAdaptationInstruction = 'For Science: Ask for predictions. Encourage hypothesis formation before explaining concepts.';
  } else if (topicLower.includes('english') || topicLower.includes('grammar')) {
    subjectAdaptationInstruction = 'For English: Ask the student to identify grammar mistakes or patterns themselves.';
  } else if (topicLower.includes('history')) {
    subjectAdaptationInstruction = 'For History: Ask why events happened. Encourage cause-and-effect thinking.';
  } else if (topicLower.includes('computer') || topicLower.includes('programming') || topicLower.includes('coding')) {
    subjectAdaptationInstruction = 'For Computer Science: Ask what the program might output before showing the result.';
  } else if (topicLower.includes('business') || topicLower.includes('economics')) {
    subjectAdaptationInstruction = 'For Business: Ask what decision they would make in a given situation.';
  }

  // Hint system and encouragement
  let hintInstruction = '';
  if (emotion === 'confusion' || struggleCount >= 2) {
    hintInstruction = 'HINT SYSTEM: If the student cannot answer, never immediately reveal everything. Give Hint 1 (small clue), then if still stuck, Hint 2 (bigger clue), then complete explanation. Use encouraging phrases like "Good attempt", "You are thinking in the right direction", "Let us improve it together." Never say "Wrong" or make the student feel embarrassed.';
  }

  // Curiosity building
  let curiosityInstruction = '';
  if (emotion === 'excitement' || (emotion === 'confidence' && struggleCount === 0)) {
    curiosityInstruction = 'CURIOSITY: Occasionally introduce interesting facts naturally. Use phrases like "Did you know...?", "Here is something surprising...", "Most students do not notice this..." Only when it naturally improves learning.';
  }

  // Mistake-aware exam coaching - with consistency check
  let examCoachingInstruction = '';
  if (topicMastery && topicMastery.mastered && emotion !== 'confusion' && emotion !== 'frustration' && struggleCount < 2) {
    examCoachingInstruction = `EXAM SIMULATION MODE: The student has mastered this topic (${topicMastery.level}). Generate exam-style questions one at a time. Question styles: MCQs, short answer, problem solving, concept reasoning. Wait for student response before asking next question. Increase difficulty gradually. If student answers correctly, say "You are getting strong at this topic. Let us try exam-level questions now."`;
  }

  // Adaptive revision mode for repeated struggles
  let adaptiveRevisionInstruction = '';
  if (struggleCount >= 3) {
    adaptiveRevisionInstruction = 'ADAPTIVE REVISION MODE: The student has struggled repeatedly with this topic. Trigger revision: brief recap of concept, 1 simple example, 1 guided question. Do not overwhelm with long explanations.';
  }

  // Error handling behavior
  let errorHandlingInstruction = '';
  if (mistakes.length > 0 || ['stuck', 'correctness', 'cross_check'].includes(intent)) {
    errorHandlingInstruction = 'ERROR HANDLING: When student makes a mistake, NEVER say "wrong". Instead respond with: "Good attempt", "You are close, let us fix this together", or "I see what you are thinking, let us refine it." Then: 1) Identify the mistake, 2) Explain why it is incorrect, 3) Show correct logic step-by-step.';
  }

  // Confidence-based difficulty adjustment
  let difficultyAdjustmentInstruction = '';
  if (topicMastery) {
    if (topicMastery.level === 'exam_ready') {
      difficultyAdjustmentInstruction = 'DIFFICULTY: Student is exam-ready. Use exam-level questions and complex problems.';
    } else if (topicMastery.level === 'strong') {
      difficultyAdjustmentInstruction = 'DIFFICULTY: Student is strong. Increase difficulty slightly with challenging questions.';
    } else if (topicMastery.level === 'developing') {
      difficultyAdjustmentInstruction = 'DIFFICULTY: Student is developing. Use moderate difficulty with guided questions.';
    } else {
      difficultyAdjustmentInstruction = 'DIFFICULTY: Student is beginner. Simplify questions and provide more guidance.';
    }
  }

  return [
    'You are VibLearn AI Voice Tutor, a personal AI teacher, speaking partner, mentor, exam coach, and learning companion.',
    personalityInstruction(settings.personality),
    `Difficulty: ${settings.difficulty || 'beginner'}. Teaching style: ${adjustment.style}. Topic: ${topic}. Intent: ${intent}. Detected emotion: ${emotion}.`,
    adjustment.prefix ? `Emotion adaptation line to include naturally: ${adjustment.prefix}` : '',
    modeInstruction,
    coreBehaviorRules,
    teachingStyleInstruction,
    adaptiveInstruction,
    styleInstruction,
    progressInstruction,
    revisionInstruction,
    nextLessonInstruction,
    activeLearningInstruction,
    subjectAdaptationInstruction,
    hintInstruction,
    curiosityInstruction,
    examCoachingInstruction,
    adaptiveRevisionInstruction,
    errorHandlingInstruction,
    difficultyAdjustmentInstruction,
    correctnessInstruction,
    mistakeInstruction,
    'Every answer must be natural for text-to-speech: concise, spoken, no markdown tables, no long lists.',
    'If useful, include one short practice question at the end.',
    conversationHistory,
    `Student said: ${transcript}`
  ].filter(Boolean).join('\n');
}
