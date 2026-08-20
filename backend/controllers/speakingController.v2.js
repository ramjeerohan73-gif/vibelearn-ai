import { query, execute } from '../config/database.js';
import { randomUUID } from 'crypto';
import {
  sanitizeLanguageCode,
  sanitizeDifficulty,
  sanitizeFeedback,
  sanitizeTranscription,
  sanitizeString
} from '../utils/sanitizer.js';
import {
  getOrCreateProfile,
  updateProfileAfterSession,
  getUserLevelRecommendation,
  trackPronunciationError,
  getPronunciationErrors
} from '../services/adaptiveLearningService.js';
import {
  generateReadingContent,
  getReadingContent,
  splitContentIntoPages
} from '../services/readerEngineService.js';
import {
  createSession,
  getSession,
  nextPage,
  previousPage,
  completePage,
  getPageProgress,
  getReadingProgress,
  completeSession,
  abandonSession,
  getUserSessions,
  getSessionWithResults,
  generatePageBreakdown
} from '../services/multiPageBookService.js';
import {
  transcribeAudioFile,
  analyzeSpeech,
  saveSpeechResult,
  getSpeechResult,
  validateAudioFile
} from '../services/speechAnalysisService.js';

function normalizeLanguage(input) {
  const value = sanitizeString(input || '');
  const byName = {
    english: 'English',
    urdu: 'Urdu',
    hindi: 'Hindi',
    spanish: 'Spanish',
    french: 'French',
    german: 'German',
    japanese: 'Japanese',
    chinese: 'Chinese',
    arabic: 'Arabic',
    portuguese: 'Portuguese',
    en: 'English',
    ur: 'Urdu',
    hi: 'Hindi',
    es: 'Spanish',
    fr: 'French',
    de: 'German',
    ja: 'Japanese',
    zh: 'Chinese',
    ar: 'Arabic',
    pt: 'Portuguese'
  };
  return byName[value.toLowerCase()] || value;
}

function normalizeLevel(input) {
  const value = sanitizeString(input || '').toLowerCase();
  const map = {
    easy: 'beginner',
    basic: 'beginner',
    beginner: 'beginner',
    medium: 'intermediate',
    intermediate: 'intermediate',
    hard: 'advanced',
    advanced: 'advanced',
    expert: 'advanced'
  };
  return map[value] || 'beginner';
}

function languageToSpeechCode(language) {
  const map = {
    Hindi: 'hi',
    Spanish: 'es',
    Urdu: 'ur',
    French: 'fr',
    German: 'de',
    Japanese: 'ja',
    Chinese: 'zh',
    Arabic: 'ar',
    Portuguese: 'pt'
  };
  return map[language] || 'en';
}

/**
 * Get user's speaking profile and current level
 */
export async function getProfile(req, res) {
  try {
    const userId = req.user.id;
    const profile = await getOrCreateProfile(userId);
    
    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile'
    });
  }
}

/**
 * Get user's level recommendation
 */
export async function getLevelRecommendation(req, res) {
  try {
    const userId = req.user.id;
    const recommendation = await getUserLevelRecommendation(userId);
    
    res.json({
      success: true,
      data: recommendation
    });
  } catch (error) {
    console.error('Error getting level recommendation:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get level recommendation'
    });
  }
}

/**
 * Start a new speaking practice session
 */
export async function startSession(req, res) {
  try {
    const userId = req.user.id;
    const { language, difficulty, mode, topic } = req.body;

    // Validate and sanitize input
    const sanitizedLanguage = normalizeLanguage(language);
    const requestedLevel = normalizeLevel(difficulty);
    const sanitizedMode = sanitizeString(mode || 'basic').toLowerCase();
    const sanitizedTopic = topic ? sanitizeString(topic) : null;

    if (!sanitizedLanguage) {
      return res.status(400).json({
        success: false,
        error: 'Language is required'
      });
    }

    // Get or create user profile
    const profile = await getOrCreateProfile(userId, sanitizedLanguage);
    profile.current_level = requestedLevel;
    
    // Generate reading content
    const content = await generateReadingContent(
      sanitizedLanguage,
      requestedLevel,
      sanitizedTopic,
      false,
      { userId, mode: sanitizedMode }
    );

    // Create session
    const session = await createSession(
      userId,
      profile.id,
      sanitizedLanguage,
      requestedLevel,
      content.total_pages || 1
    );

    // Split content into pages if multi-page
    const pages = content.total_pages > 1 
      ? splitContentIntoPages(content.content, Math.ceil(content.word_count / content.total_pages))
      : [content.content];

    res.json({
      success: true,
      data: {
        session,
        content: {
          ...content,
          pages: pages,
          current_page: 1
        },
        profile: {
          level: requestedLevel,
          language: profile.language
        }
      }
    });
  } catch (error) {
    console.error('Error starting session:', error);
    res.status(error.status || 500).json({
      success: false,
      error: error.userMessage || error.message || 'Failed to start session',
      code: error.errorType || 'SPEAKING_START_FAILED'
    });
  }
}

/**
 * Navigate to next page
 */
export async function goToNextPage(req, res) {
  try {
    const userId = req.user.id;
    const { sessionId } = req.params;

    const result = await nextPage(sessionId, userId);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error going to next page:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to navigate to next page'
    });
  }
}

/**
 * Navigate to previous page
 */
export async function goToPreviousPage(req, res) {
  try {
    const userId = req.user.id;
    const { sessionId } = req.params;

    const result = await previousPage(sessionId, userId);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error going to previous page:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to navigate to previous page'
    });
  }
}

/**
 * Complete a page with audio upload
 */
export async function completePageWithAudio(req, res) {
  try {
    const userId = req.user.id;
    const { sessionId } = req.params;
    const { pageNumber, readingId, durationSeconds } = req.body;
    const audioFile = req.file;

    if (!audioFile) {
      return res.status(400).json({
        success: false,
        error: 'Audio file is required'
      });
    }

    // Validate audio file
    validateAudioFile(audioFile);

    // Complete page
    const result = await completePage(
      sessionId,
      userId,
      readingId,
      pageNumber,
      audioFile.path,
      durationSeconds || 0
    );

    // Transcribe and analyze audio
    const session = await getSession(sessionId, userId);
    
    const browserTranscript = sanitizeTranscription(req.body.transcript || '');
    const transcription = browserTranscript
      ? { text: browserTranscript, language: languageToSpeechCode(session.language), duration: durationSeconds || 0 }
      : await transcribeAudioFile(
          audioFile.path,
          languageToSpeechCode(session.language),
          false
        );

    const analysis = await analyzeSpeech(
      transcription.text,
      session.language,
      session.level,
      false,
      req.body.expectedText || ''
    );

    // Save speech result
    const resultId = await saveSpeechResult(
      sessionId,
      userId,
      audioFile.path,
      audioFile.size,
      transcription.text,
      analysis
    );

    // Track pronunciation errors
    if (analysis.pronunciation_problems && analysis.pronunciation_problems.length > 0) {
      for (const problem of analysis.pronunciation_problems) {
        await trackPronunciationError(
          userId,
          problem.word,
          problem.issue,
          session.language
        );
      }
    }

    res.json({
      success: true,
      data: {
        page_progress: result,
        transcription: transcription.text,
        analysis: analysis,
        result_id: resultId
      }
    });
  } catch (error) {
    console.error('Error completing page with audio:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to complete page with audio'
    });
  }
}

/**
 * Upload and analyze audio for session
 */
export async function uploadAndAnalyze(req, res) {
  try {
    const userId = req.user.id;
    const { sessionId } = req.params;
    const audioFile = req.file;

    if (!audioFile) {
      return res.status(400).json({
        success: false,
        error: 'Audio file is required'
      });
    }

    // Validate audio file
    validateAudioFile(audioFile);

    // Get session
    const session = await getSession(sessionId, userId);
    
    const browserTranscript = sanitizeTranscription(req.body.transcript || '');
    const transcription = browserTranscript
      ? { text: browserTranscript, language: languageToSpeechCode(session.language), duration: 0 }
      : await transcribeAudioFile(
          audioFile.path,
          languageToSpeechCode(session.language),
          false
        );

    // Analyze speech
    const analysis = await analyzeSpeech(
      transcription.text,
      session.language,
      session.level,
      false,
      req.body.expectedText || ''
    );

    // Save speech result
    const resultId = await saveSpeechResult(
      sessionId,
      userId,
      audioFile.path,
      audioFile.size,
      transcription.text,
      analysis
    );

    // Track pronunciation errors
    if (analysis.pronunciation_problems && analysis.pronunciation_problems.length > 0) {
      for (const problem of analysis.pronunciation_problems) {
        await trackPronunciationError(
          userId,
          problem.word,
          problem.issue,
          session.language
        );
      }
    }

    res.json({
      success: true,
      data: {
        transcription: transcription.text,
        analysis: analysis,
        result_id: resultId
      }
    });
  } catch (error) {
    console.error('Error uploading and analyzing audio:', error);
    res.status(error.status || 500).json({
      success: false,
      error: error.userMessage || error.message || 'Failed to upload and analyze audio',
      code: error.errorType || 'SPEECH_ANALYSIS_FAILED'
    });
  }
}

/**
 * End session and update profile
 */
export async function endSession(req, res) {
  try {
    const userId = req.user.id;
    const { sessionId } = req.params;
    const { overallScore, durationSeconds, wordsCount } = req.body;

    // Complete session
    await completeSession(sessionId, userId, overallScore);

    // Update profile
    const profileUpdate = await updateProfileAfterSession(
      userId,
      sessionId,
      overallScore,
      durationSeconds || 0,
      wordsCount || 0
    );

    res.json({
      success: true,
      data: {
        session_completed: true,
        profile: profileUpdate.profile,
        level_up: profileUpdate.level_up,
        previous_level: profileUpdate.previous_level
      }
    });
  } catch (error) {
    console.error('Error ending session:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to end session'
    });
  }
}

/**
 * Get session history
 */
export async function getHistory(req, res) {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const sessions = await getUserSessions(userId, limit, offset);

    res.json({
      success: true,
      data: sessions
    });
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch history'
    });
  }
}

/**
 * Get session details with results
 */
export async function getSessionDetails(req, res) {
  try {
    const userId = req.user.id;
    const { sessionId } = req.params;

    const details = await getSessionWithResults(sessionId, userId);

    res.json({
      success: true,
      data: details
    });
  } catch (error) {
    console.error('Error fetching session details:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch session details'
    });
  }
}

/**
 * Get user progress
 */
export async function getProgress(req, res) {
  try {
    const userId = req.user.id;

    const result = await query(
      `SELECT up.*, usp.current_level, usp.average_score, usp.total_sessions
       FROM user_progress up
       JOIN user_speaking_profiles usp ON up.profile_id = usp.id
       WHERE up.user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.json({
        success: true,
        data: null
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching progress:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch progress'
    });
  }
}

/**
 * Get pronunciation errors
 */
export async function getPronunciationErrorsEndpoint(req, res) {
  try {
    const userId = req.user.id;
    const { language } = req.query;
    const limit = parseInt(req.query.limit) || 10;

    const errors = await getPronunciationErrors(userId, language || 'English', limit);

    res.json({
      success: true,
      data: errors
    });
  } catch (error) {
    console.error('Error fetching pronunciation errors:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch pronunciation errors'
    });
  }
}

export default {
  getProfile,
  getLevelRecommendation,
  startSession,
  goToNextPage,
  goToPreviousPage,
  completePageWithAudio,
  uploadAndAnalyze,
  endSession,
  getHistory,
  getSessionDetails,
  getProgress,
  getPronunciationErrorsEndpoint
};
