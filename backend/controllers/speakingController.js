import { query, execute } from '../config/database.js';
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  sanitizeLanguageCode,
  sanitizeDifficulty,
  sanitizeMode,
  sanitizeFeedback,
  sanitizeTranscription,
  sanitizeString
} from '../utils/sanitizer.js';
import { getAIProvider } from '../services/ai/providerInterface.js';

/**
 * Get all available speaking subjects
 * Returns languages with difficulty levels
 */
export async function getSubjects(req, res) {
  try {
    const result = await query(
      `SELECT id, language, difficulty, description, practice_goals, is_active
       FROM speaking_subjects
       WHERE is_active = 1
       ORDER BY language, difficulty`,
      []
    );

    // Group by language
    const grouped = {};
    result.rows.forEach(subject => {
      if (!grouped[subject.language]) {
        grouped[subject.language] = [];
      }
      grouped[subject.language].push({
        id: subject.id,
        difficulty: subject.difficulty,
        description: subject.description,
        practice_goals: subject.practice_goals
      });
    });

    res.json({
      success: true,
      data: grouped
    });
  } catch (error) {
    console.error('Error fetching speaking subjects:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch speaking subjects'
    });
  }
}

/**
 * Generate AI reading content
 * Uses OpenAI to generate practice content based on language and difficulty
 */
export async function generateContent(req, res) {
  try {
    const { language, difficulty, mode, topic } = req.body;

    // Validate and sanitize input
    const sanitizedLanguage = sanitizeLanguageCode(language);
    const sanitizedDifficulty = sanitizeDifficulty(difficulty);
    const sanitizedMode = sanitizeMode(mode);
    const sanitizedTopic = topic ? sanitizeString(topic) : null;

    if (!sanitizedLanguage || !sanitizedDifficulty || !sanitizedMode) {
      return res.status(400).json({
        success: false,
        error: 'Language, difficulty, and mode are required'
      });
    }

    // Get AI provider
    const provider = getAIProvider();
    console.log(`🎤 Speaking Practice using AI provider: ${process.env.AI_PROVIDER || 'default'}`);

    // Check if we have cached content
    const cachedResult = await query(
      `SELECT id, title, content, topic, word_count
       FROM reading_content
       WHERE language = $1 AND difficulty = $2 AND mode = $3
       AND (topic = $4 OR topic IS NULL)
       ORDER BY usage_count ASC
       LIMIT 1`,
      [sanitizedLanguage, sanitizedDifficulty, sanitizedMode, sanitizedTopic || null]
    );

    if (cachedResult.rows.length > 0) {
      // Update usage count
      await execute(
        `UPDATE reading_content SET usage_count = usage_count + 1 WHERE id = $1`,
        [cachedResult.rows[0].id]
      );

      return res.json({
        success: true,
        data: {
          id: cachedResult.rows[0].id,
          title: cachedResult.rows[0].title,
          content: cachedResult.rows[0].content,
          topic: cachedResult.rows[0].topic,
          word_count: cachedResult.rows[0].word_count,
          estimated_reading_time: cachedResult.rows[0].estimated_reading_time || Math.ceil(cachedResult.rows[0].word_count / 150),
          difficulty: sanitizedDifficulty,
          generated_by: 'database'
        }
      });
    }

    // Generate new content using OpenAI
    // Determine sentence count based on difficulty
    let sentenceCount = 10;
    let vocabularyLevel = 'simple';
    let topicType = 'daily life';
    
    if (sanitizedDifficulty === 'beginner') {
      sentenceCount = 10;
      vocabularyLevel = 'simple';
      topicType = 'daily life';
    } else if (sanitizedDifficulty === 'intermediate') {
      sentenceCount = 18;
      vocabularyLevel = 'medium';
      topicType = 'conversation';
    } else if (sanitizedDifficulty === 'advanced') {
      sentenceCount = 28;
      vocabularyLevel = 'complex';
      topicType = 'professional';
    }

    const prompt = `Generate a reading passage for ${sanitizedLanguage} language practice.
    
Difficulty level: ${sanitizedDifficulty}
Practice mode: ${sanitizedMode}
${sanitizedTopic ? `Topic: ${sanitizedTopic}` : `Topic: ${topicType} topics`}

Requirements:
- Generate exactly ${sentenceCount} sentences
- Use ${vocabularyLevel} vocabulary appropriate for ${sanitizedDifficulty} level
- Make it suitable for reading aloud (1-2 minutes of speaking practice)
- Each sentence should be meaningful and complete
- Include a title
- Focus on ${topicType} topics
- Sentences should flow naturally when read aloud

Format the response as JSON:
{
  "title": "Title of the passage",
  "content": "The passage text with ${sentenceCount} sentences",
  "topic": "main topic",
  "estimated_reading_time": "1-2 minutes"
}`;

    console.log(`🎤 Speaking Practice Request - Language: ${sanitizedLanguage}, Difficulty: ${sanitizedDifficulty}, Mode: ${sanitizedMode}`);
    console.log(`🎤 Prompt being sent to AI:`, prompt.substring(0, 200) + '...');

    // Use AI provider to generate content
    const completion = await provider._makeChatRequest([
      {
        role: 'system',
        content: 'You are a language learning content generator. Create engaging, appropriate reading passages for language learners. Always respond with valid JSON.'
      },
      {
        role: 'user',
        content: prompt
      }
    ], {
      temperature: 0.7,
      maxTokens: 1000
    });

    console.log(`🎤 AI Response received:`, completion.content.substring(0, 200) + '...');

    let generatedContent;
    try {
      generatedContent = JSON.parse(completion.content);
    } catch (parseError) {
      // Fallback if JSON parsing fails
      generatedContent = {
        title: `${language} Practice`,
        content: completion.content,
        topic: topic || 'General'
      };
    }

    // Calculate word count and estimated reading time
    const wordCount = generatedContent.content.split(/\s+/).length;
    const estimatedReadingTime = Math.ceil(wordCount / 150); // Average reading speed: 150 words per minute

    // Save to database
    const contentId = randomUUID();
    await execute(
      `INSERT INTO reading_content (id, language, difficulty, mode, title, content, topic, word_count, estimated_reading_time, generated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [contentId, sanitizedLanguage, sanitizedDifficulty, sanitizedMode, generatedContent.title, generatedContent.content, generatedContent.topic, wordCount, estimatedReadingTime, 'openai']
    );

    res.json({
      success: true,
      data: {
        id: contentId,
        title: generatedContent.title,
        content: generatedContent.content,
        topic: generatedContent.topic,
        word_count: wordCount,
        estimated_reading_time: estimatedReadingTime,
        difficulty: sanitizedDifficulty,
        generated_by: 'openai'
      }
    });
  } catch (error) {
    console.error('Error generating content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate content. Please try again.'
    });
  }
}

/**
 * Create a new practice session
 */
export async function createSession(req, res) {
  try {
    const { language, difficulty, mode, total_pages } = req.body;
    const userId = req.user.id;

    // Validate and sanitize input
    const sanitizedLanguage = sanitizeLanguageCode(language);
    const sanitizedDifficulty = sanitizeDifficulty(difficulty);
    const sanitizedMode = sanitizeMode(mode);
    const totalPages = total_pages || 1;

    if (!sanitizedLanguage || !sanitizedDifficulty || !sanitizedMode) {
      return res.status(400).json({
        success: false,
        error: 'Language, difficulty, and mode are required'
      });
    }

    const sessionId = randomUUID();
    await execute(
      `INSERT INTO practice_sessions (id, user_id, language, difficulty, mode, total_pages, current_page, status, started_at)
       VALUES ($1, $2, $3, $4, $5, $6, 1, 'in_progress', datetime('now'))`,
      [sessionId, userId, sanitizedLanguage, sanitizedDifficulty, sanitizedMode, totalPages]
    );

    res.json({
      success: true,
      data: {
        id: sessionId,
        language: sanitizedLanguage,
        difficulty: sanitizedDifficulty,
        mode: sanitizedMode,
        total_pages: totalPages,
        current_page: 1,
        status: 'in_progress'
      }
    });
  } catch (error) {
    console.error('Error creating practice session:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create practice session'
    });
  }
}

/**
 * Get user's practice sessions
 */
export async function getSessions(req, res) {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const result = await query(
      `SELECT id, language, difficulty, mode, total_pages, current_page, 
              duration_seconds, status, overall_score, started_at, completed_at
       FROM practice_sessions
       WHERE user_id = $1
       ORDER BY started_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching practice sessions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch practice sessions'
    });
  }
}

/**
 * Update practice session
 */
export async function updateSession(req, res) {
  try {
    const { sessionId } = req.params;
    const { current_page, total_pages, duration_seconds, status, overall_score } = req.body;
    const userId = req.user.id;

    // Verify session belongs to user
    const sessionCheck = await query(
      `SELECT id FROM practice_sessions WHERE id = $1 AND user_id = $2`,
      [sessionId, userId]
    );

    if (sessionCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (current_page !== undefined) {
      updates.push(`current_page = $${paramCount++}`);
      values.push(current_page);
    }
    if (total_pages !== undefined) {
      updates.push(`total_pages = $${paramCount++}`);
      values.push(total_pages);
    }
    if (duration_seconds !== undefined) {
      updates.push(`duration_seconds = $${paramCount++}`);
      values.push(duration_seconds);
    }
    if (status !== undefined) {
      updates.push(`status = $${paramCount++}`);
      values.push(status);
      if (status === 'completed') {
        updates.push(`completed_at = datetime('now')`);
      }
    }
    if (overall_score !== undefined) {
      updates.push(`overall_score = $${paramCount++}`);
      values.push(overall_score);
    }

    updates.push(`updated_at = datetime('now')`);
    values.push(sessionId);
    values.push(userId);

    await execute(
      `UPDATE practice_sessions SET ${updates.join(', ')} WHERE id = $${paramCount++} AND user_id = $${paramCount++}`,
      values
    );

    res.json({
      success: true,
      message: 'Session updated successfully'
    });
  } catch (error) {
    console.error('Error updating practice session:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update practice session'
    });
  }
}

/**
 * Analyze audio using OpenAI Whisper
 */
export async function analyzeAudio(req, res) {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;
    const audioFile = req.file;

    if (!audioFile) {
      return res.status(400).json({
        success: false,
        error: 'No audio file provided'
      });
    }

    // Verify session belongs to user
    const sessionCheck = await query(
      `SELECT id FROM practice_sessions WHERE id = $1 AND user_id = $2`,
      [sessionId, userId]
    );

    if (sessionCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    // Check if OpenAI service is available
    if (!isServiceAvailable()) {
      return res.status(429).json({
        success: false,
        error: 'AI service temporarily unavailable due to rate limits. Please try again later.'
      });
    }

    // Transcribe audio using Whisper
    const transcription = await transcribeAudio({
      file: fs.createReadStream(audioFile.path),
      model: process.env.OPENAI_WHISPER_MODEL || 'whisper-1',
      language: 'en' // This should be dynamic based on session language
    });

    // Sanitize transcription
    const sanitizedTranscription = sanitizeTranscription(transcription.text);

    // Save speech result with detailed analysis fields
    const resultId = randomUUID();
    const audioStats = fs.statSync(audioFile.path);

    await execute(
      `INSERT INTO speech_results (id, session_id, user_id, audio_file_path, audio_file_size, transcription, 
                                   pronunciation_score, fluency_score, confidence_score, grammar_score, overall_score,
                                   mispronounced_words, accent_clarity, speaking_speed, pause_count, hesitation_count,
                                   sentence_flow, voice_stability, volume_level, grammar_mistakes, sentence_accuracy,
                                   naturalness_score, expression_score, tone_analysis, ai_feedback, practice_recommendations, analyzed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, datetime('now'))`,
      [resultId, sessionId, userId, audioFile.path, audioStats.size, sanitizedTranscription,
       0, 0, 0, 0, 0, '[]', 0, 0, 0, 0, 0, 0, 0, '[]', 0, 0, 0, '{}', '', '']
    );

    res.json({
      success: true,
      data: {
        id: resultId,
        transcription: sanitizedTranscription,
        audio_file_path: audioFile.path
      }
    });
  } catch (error) {
    console.error('Error analyzing audio:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze audio. Please try again.'
    });
  }
}

/**
 * Generate AI feedback based on speech analysis
 */
export async function generateFeedback(req, res) {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    // Get speech results for the session
    const speechResult = await query(
      `SELECT id, transcription FROM speech_results WHERE session_id = $1 AND user_id = $2`,
      [sessionId, userId]
    );

    if (speechResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No speech analysis found for this session'
      });
    }

    const transcription = speechResult.rows[0].transcription;

    // Sanitize transcription
    const sanitizedTranscription = sanitizeTranscription(transcription);

    // Get session details
    const session = await query(
      `SELECT language, difficulty, mode FROM practice_sessions WHERE id = $1`,
      [sessionId]
    );

    if (session.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    const sessionData = session.rows[0];

    // Check if OpenAI service is available
    if (!isServiceAvailable()) {
      return res.status(429).json({
        success: false,
        error: 'AI service temporarily unavailable due to rate limits. Please try again later.'
      });
    }

    // Generate feedback using OpenAI
    const prompt = `Analyze the following speech transcription for a ${sessionData.language} language learner.

Difficulty level: ${sessionData.difficulty}
Practice mode: ${sessionData.mode}

Transcription: "${sanitizedTranscription}"

Provide detailed analysis and feedback in JSON format:
{
  "pronunciation_score": <number 0-100>,
  "fluency_score": <number 0-100>,
  "confidence_score": <number 0-100>,
  "grammar_score": <number 0-100>,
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
  "tone_analysis": {"tone": "formal/casual", "emotion": "neutral/enthusiastic"},
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "ai_feedback": "detailed feedback paragraph",
  "practice_recommendations": "specific recommendations for improvement"
}`;

    const completion = await generateChatCompletion({
      model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat,',
      messages: [
        {
          role: 'system',
          content: 'You are an expert language coach and speech analyst. Provide detailed, constructive feedback for language learners.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 1000
    });

    let feedback;
    try {
      feedback = JSON.parse(completion.choices[0].message.content);
    } catch (parseError) {
      // Fallback if JSON parsing fails
      feedback = {
        pronunciation_score: 75,
        fluency_score: 75,
        confidence_score: 75,
        grammar_score: 75,
        overall_score: 75,
        ai_feedback: completion.choices[0].message.content,
        practice_recommendations: 'Continue practicing daily'
      };
    }

    // Sanitize feedback text
    if (feedback.ai_feedback) {
      feedback.ai_feedback = sanitizeFeedback(feedback.ai_feedback);
    }
    if (feedback.practice_recommendations) {
      feedback.practice_recommendations = sanitizeFeedback(feedback.practice_recommendations);
    }

    // Update speech result with feedback
    await execute(
      `UPDATE speech_results
       SET pronunciation_score = $1, fluency_score = $2, confidence_score = $3, grammar_score = $4,
           overall_score = $5, mispronounced_words = $6, pronunciation_problems = $7, accent_clarity = $8, speaking_speed = $9,
           pause_count = $10, hesitation_count = $11, sentence_flow = $12, voice_stability = $13, volume_level = $14,
           grammar_mistakes = $15, sentence_accuracy = $16, naturalness_score = $17, expression_score = $18,
           tone_analysis = $19, ai_feedback = $20, practice_recommendations = $21
       WHERE id = $22`,
      [
        feedback.pronunciation_score,
        feedback.fluency_score,
        feedback.confidence_score,
        feedback.grammar_score,
        feedback.overall_score,
        JSON.stringify(feedback.mispronounced_words || []),
        JSON.stringify(feedback.pronunciation_problems || []),
        feedback.accent_clarity,
        feedback.speaking_speed,
        feedback.pause_count,
        feedback.hesitation_count,
        feedback.sentence_flow,
        feedback.voice_stability,
        feedback.volume_level,
        JSON.stringify(feedback.grammar_mistakes || []),
        feedback.sentence_accuracy,
        feedback.naturalness_score,
        feedback.expression_score,
        JSON.stringify(feedback.tone_analysis || {}),
        feedback.ai_feedback,
        feedback.practice_recommendations,
        speechResult.rows[0].id
      ]
    );

    // Update session with overall score
    await execute(
      `UPDATE practice_sessions SET overall_score = $1, status = 'completed', completed_at = datetime('now') WHERE id = $2`,
      [feedback.overall_score, sessionId]
    );

    res.json({
      success: true,
      data: feedback
    });
  } catch (error) {
    console.error('Error generating feedback:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate feedback. Please try again.'
    });
  }
}

/**
 * Get session details with results
 */
export async function getSessionDetails(req, res) {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    // Get session details
    const session = await query(
      `SELECT * FROM practice_sessions WHERE id = $1 AND user_id = $2`,
      [sessionId, userId]
    );

    if (session.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    // Get speech results
    const results = await query(
      `SELECT * FROM speech_results WHERE session_id = $1`,
      [sessionId]
    );

    res.json({
      success: true,
      data: {
        session: session.rows[0],
        results: results.rows
      }
    });
  } catch (error) {
    console.error('Error fetching session details:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch session details'
    });
  }
}
