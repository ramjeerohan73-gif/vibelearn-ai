import { query, execute } from '../config/database.js';
import { randomUUID } from 'crypto';
import { transcribeAudio } from '../utils/openaiHelper.js';
import { sanitizeTranscription, sanitizeFeedback } from '../utils/sanitizer.js';
import { getAIProvider, MockAIProvider } from './ai/providerInterface.js';

/**
 * Speech Analysis Service
 * Handles Whisper STT and GPT-based speech analysis
 */

/**
 * Transcribe audio using Whisper STT
 */
export async function transcribeAudioFile(audioFilePath, language = 'en', useMock = false) {
  try {
    if (useMock || process.env.AI_MODE === 'mock') {
      throw new Error('AI Speaking Practice requires real transcription; mock transcription is disabled.');
    }

    const fs = await import('fs');

    const transcription = await transcribeAudio({
      file: fs.createReadStream(audioFilePath),
      model: process.env.OPENROUTER_WHISPER_MODEL || 'whisper-1',
      language: language
    });

    return {
      text: sanitizeTranscription(transcription.text),
      language: transcription.language || language,
      duration: transcription.duration
    };
  } catch (error) {
    console.error('Error transcribing audio:', error);
    // Don't crash the server - return error that can be handled by controller
    throw new Error(`Speech transcription failed: ${error.message}. This feature requires OpenAI Whisper API.`);
  }
}

/**
 * Analyze speech using GPT
 */
export async function analyzeSpeech(transcription, language, level, useMock = false, expectedText = '') {
  try {
    if (useMock || process.env.AI_MODE === 'mock') {
      throw new Error('AI Speaking Practice requires OpenRouter analysis; mock analysis is disabled.');
    }

    const provider = getAIProvider();
    if (provider instanceof MockAIProvider) {
      throw new Error('OpenRouter is not configured. Set AI_PROVIDER=openrouter and OPENROUTER_API_KEY.');
    }

    const prompt = `Analyze the following speech transcription for a ${language} language learner.

Difficulty level: ${level}
Expected paragraph: "${expectedText}"

Transcription: "${transcription}"

Provide detailed analysis and feedback in JSON format:
{
  "pronunciation_score": <number 0-100>,
  "fluency_score": <number 0-100>,
  "confidence_score": <number 0-100>,
  "grammar_score": <number 0-100>,
  "vocabulary_score": <number 0-100>,
  "overall_score": <number 0-100>,
  "mispronounced_words": ["word1", "word2"],
  "pronunciation_problems": [{"word": "comfortable", "issue": "needs better pronunciation of 't' sound"}],
  "accent_clarity": <number 0-100>,
  "speaking_speed": <number (words per minute)>,
  "pause_count": <number>,
  "hesitation_count": <number>,
  "sentence_flow": <number 0-100>,
  "voice_stability": <number 0-100>,
  "volume_level": <number 0-100>,
  "grammar_mistakes": ["mistake1", "mistake2"],
  "sentence_accuracy": <number 0-100>,
  "naturalness_score": <number 0-100>,
  "expression_score": <number 0-100>,
  "natural_pauses_score": <number 0-100>,
  "word_accuracy_score": <number 0-100>,
  "sentence_completion_score": <number 0-100>,
  "overall_communication_score": <number 0-100>,
  "tone_analysis": {"tone": "formal/casual", "emotion": "neutral/enthusiastic"},
  "vocabulary_diversity": <number 0-100>,
  "advanced_words_used": ["word1", "word2"],
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "ai_feedback": "detailed feedback paragraph",
  "practice_recommendations": "specific recommendations for improvement",
  "improvement_plan": ["step 1", "step 2", "step 3"],
  "badges": ["badge1", "badge2"]
}`;

    const completion = await provider._makeChatRequest(
      [
        {
          role: 'system',
          content: 'You are an expert speech AI evaluator and language coach. Return only valid JSON. Scores must be based on the transcript and expected paragraph, not random.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      { temperature: 0.25, maxTokens: 1800 }
    );

    let analysis;
    try {
      analysis = JSON.parse(completion.content.replace(/```json|```/g, '').trim());
    } catch (parseError) {
      throw new Error('OpenRouter returned unreadable speech analysis JSON.');
    }

    // Sanitize feedback text
    if (analysis.ai_feedback) {
      analysis.ai_feedback = sanitizeFeedback(analysis.ai_feedback);
    }
    if (analysis.practice_recommendations) {
      analysis.practice_recommendations = sanitizeFeedback(analysis.practice_recommendations);
    }

    return analysis;
  } catch (error) {
    console.error('Error analyzing speech:', error);
    // Don't crash the server - return error that can be handled by controller
    throw new Error(`Speech analysis failed: ${error.message}. This feature requires OpenRouter API configuration.`);
  }
}

/**
 * Save speech analysis result
 */
export async function saveSpeechResult(sessionId, userId, audioFilePath, audioFileSize, transcription, analysis) {
  try {
    const resultId = randomUUID();

    await execute(
      `INSERT INTO speaking_results (
        id, session_id, user_id, audio_file_path, audio_file_size, transcription,
        pronunciation_score, pronunciation_problems, mispronounced_words,
        fluency_score, speaking_speed, pause_count, hesitation_count, sentence_flow,
        confidence_score, voice_stability, volume_level,
        grammar_score, grammar_mistakes, sentence_accuracy,
        vocabulary_score, vocabulary_diversity, advanced_words_used,
        naturalness_score, expression_score, tone_analysis,
        overall_score, ai_feedback, practice_recommendations
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9,
        $10, $11, $12, $13, $14,
        $15, $16, $17,
        $18, $19, $20,
        $21, $22, $23,
        $24, $25, $26,
        $27, $28, $29
      )`,
      [
        resultId, sessionId, userId, audioFilePath, audioFileSize, transcription,
        analysis.pronunciation_score || 0,
        JSON.stringify(analysis.pronunciation_problems || []),
        JSON.stringify(analysis.mispronounced_words || []),
        analysis.fluency_score || 0,
        analysis.speaking_speed || 0,
        analysis.pause_count || 0,
        analysis.hesitation_count || 0,
        analysis.sentence_flow || 0,
        analysis.confidence_score || 0,
        analysis.voice_stability || 0,
        analysis.volume_level || 0,
        analysis.grammar_score || 0,
        JSON.stringify(analysis.grammar_mistakes || []),
        analysis.sentence_accuracy || 0,
        analysis.vocabulary_score || 0,
        analysis.vocabulary_diversity || 0,
        JSON.stringify(analysis.advanced_words_used || []),
        analysis.naturalness_score || 0,
        analysis.expression_score || 0,
        JSON.stringify(analysis.tone_analysis || {}),
        analysis.overall_score || 0,
        analysis.ai_feedback || '',
        analysis.practice_recommendations || ''
      ]
    );

    return resultId;
  } catch (error) {
    console.error('Error saving speech result:', error);
    throw error;
  }
}

/**
 * Get speech result by session ID
 */
export async function getSpeechResult(sessionId, userId) {
  try {
    const result = await query(
      `SELECT * FROM speaking_results WHERE session_id = $1 AND user_id = $2`,
      [sessionId, userId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    
    // Parse JSON fields
    return {
      ...row,
      pronunciation_problems: JSON.parse(row.pronunciation_problems || '[]'),
      mispronounced_words: JSON.parse(row.mispronounced_words || '[]'),
      grammar_mistakes: JSON.parse(row.grammar_mistakes || '[]'),
      advanced_words_used: JSON.parse(row.advanced_words_used || '[]'),
      tone_analysis: JSON.parse(row.tone_analysis || '{}')
    };
  } catch (error) {
    console.error('Error getting speech result:', error);
    throw error;
  }
}

/**
 * Mock transcription for testing
 */
function mockTranscription(language) {
  const mockTranscriptions = {
    en: 'This is a mock transcription of the audio file. The user is practicing their speaking skills with the AI coach.',
    hi: 'यह ऑडियो फ़ाइल का एक मॉक ट्रांसक्रिप्शन है। उपयोगकर्ता AI कोच के साथ अपने बोलने के कौशल का अभ्यास कर रहा है।',
    es: 'Esta es una transcripción simulada del archivo de audio. El usuario está practicando sus habilidades de habla con el entrenador de IA.'
  };

  return {
    text: mockTranscriptions[language] || mockTranscriptions.en,
    language: language,
    duration: 60
  };
}

/**
 * Mock analysis for testing
 */
function mockAnalysis(level) {
  const baseScore = level === 'beginner' ? 75 : level === 'intermediate' ? 82 : 88;
  const variance = Math.floor(Math.random() * 10) - 5;

  return {
    pronunciation_score: Math.min(100, Math.max(0, baseScore + variance)),
    fluency_score: Math.min(100, Math.max(0, baseScore + variance - 2)),
    confidence_score: Math.min(100, Math.max(0, baseScore + variance - 5)),
    grammar_score: Math.min(100, Math.max(0, baseScore + variance + 3)),
    vocabulary_score: Math.min(100, Math.max(0, baseScore + variance - 1)),
    overall_score: Math.min(100, Math.max(0, baseScore + variance)),
    mispronounced_words: ['comfortable', 'opportunity', 'vegetable'],
    pronunciation_problems: [
      { word: 'comfortable', issue: 'needs better pronunciation of "t" sound' },
      { word: 'opportunity', issue: 'emphasize the "p" sound more clearly' },
      { word: 'vegetable', issue: 'practice the "v" sound' }
    ],
    accent_clarity: Math.min(100, Math.max(0, baseScore + variance - 3)),
    speaking_speed: 120 + Math.floor(Math.random() * 30),
    pause_count: Math.floor(Math.random() * 5) + 2,
    hesitation_count: Math.floor(Math.random() * 3),
    sentence_flow: Math.min(100, Math.max(0, baseScore + variance - 4)),
    voice_stability: Math.min(100, Math.max(0, baseScore + variance - 2)),
    volume_level: Math.min(100, Math.max(0, baseScore + variance)),
    grammar_mistakes: [],
    sentence_accuracy: Math.min(100, Math.max(0, baseScore + variance + 5)),
    naturalness_score: Math.min(100, Math.max(0, baseScore + variance - 3)),
    expression_score: Math.min(100, Math.max(0, baseScore + variance - 4)),
    tone_analysis: {
      tone: 'casual',
      emotion: 'neutral'
    },
    vocabulary_diversity: Math.min(100, Math.max(0, baseScore + variance - 5)),
    advanced_words_used: ['however', 'furthermore', 'consequently'],
    strengths: [
      'Clear pronunciation of most words',
      'Good sentence structure',
      'Confident speaking style',
      'Appropriate vocabulary usage'
    ],
    improvements: [
      'Practice syllable stress on longer words',
      'Work on speaking speed consistency',
      'Improve word endings',
      'Add more expression to your voice'
    ],
    ai_feedback: `Your speaking skills are showing good progress at the ${level} level. Your pronunciation is generally clear, with some room for improvement on specific words. Your fluency is developing well, and you show confidence in your delivery. Focus on practicing the highlighted problem words and work on maintaining a consistent speaking speed. Continue practicing daily to build muscle memory and improve your overall speaking ability.`,
    practice_recommendations: `Practice 15-20 minutes daily focusing on the problem words identified. Read aloud from varied content to improve fluency. Record yourself to track progress over time. Work on syllable stress patterns in longer words. Practice speaking at a consistent pace.`
  };
}

/**
 * Check if audio file is valid
 */
export function validateAudioFile(file) {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/webm', 'audio/ogg', 'audio/m4a'];

  if (file.size > maxSize) {
    throw new Error('Audio file size exceeds 10MB limit');
  }

  if (!allowedTypes.includes(file.mimetype)) {
    throw new Error('Invalid audio file type');
  }

  return true;
}

export default {
  transcribeAudioFile,
  analyzeSpeech,
  saveSpeechResult,
  getSpeechResult,
  validateAudioFile
};
