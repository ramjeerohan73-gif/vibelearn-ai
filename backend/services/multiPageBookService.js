import { query, execute } from '../config/database.js';
import { randomUUID } from 'crypto';
import { splitContentIntoPages } from './readerEngineService.js';

/**
 * Multi-Page Book System Service
 * Manages page navigation, progress tracking, and session completion
 */

/**
 * Create a new speaking session with multi-page support
 */
export async function createSession(userId, profileId, language, level, totalPages = 1) {
  try {
    const sessionId = randomUUID();
    
    await execute(
      `INSERT INTO speaking_sessions (id, user_id, profile_id, language, level, total_pages, current_page, status)
       VALUES ($1, $2, $3, $4, $5, $6, 1, 'in_progress')`,
      [sessionId, userId, profileId, language, level, totalPages]
    );

    return {
      id: sessionId,
      user_id: userId,
      profile_id: profileId,
      language,
      level,
      total_pages: totalPages,
      current_page: 1,
      pages_completed: 0,
      status: 'in_progress'
    };
  } catch (error) {
    console.error('Error creating session:', error);
    throw error;
  }
}

/**
 * Get session details
 */
export async function getSession(sessionId, userId) {
  try {
    const result = await query(
      `SELECT * FROM speaking_sessions WHERE id = $1 AND user_id = $2`,
      [sessionId, userId]
    );

    if (result.rows.length === 0) {
      throw new Error('Session not found');
    }

    return result.rows[0];
  } catch (error) {
    console.error('Error getting session:', error);
    throw error;
  }
}

/**
 * Navigate to next page
 */
export async function nextPage(sessionId, userId) {
  try {
    const session = await getSession(sessionId, userId);
    
    if (session.current_page >= session.total_pages) {
      throw new Error('Already on last page');
    }

    const newPage = session.current_page + 1;
    
    await execute(
      `UPDATE speaking_sessions
       SET current_page = $1, updated_at = datetime('now')
       WHERE id = $2 AND user_id = $3`,
      [newPage, sessionId, userId]
    );

    return {
      current_page: newPage,
      total_pages: session.total_pages,
      progress: Math.round((newPage / session.total_pages) * 100)
    };
  } catch (error) {
    console.error('Error navigating to next page:', error);
    throw error;
  }
}

/**
 * Navigate to previous page
 */
export async function previousPage(sessionId, userId) {
  try {
    const session = await getSession(sessionId, userId);
    
    if (session.current_page <= 1) {
      throw new Error('Already on first page');
    }

    const newPage = session.current_page - 1;
    
    await execute(
      `UPDATE speaking_sessions
       SET current_page = $1, updated_at = datetime('now')
       WHERE id = $2 AND user_id = $3`,
      [newPage, sessionId, userId]
    );

    return {
      current_page: newPage,
      total_pages: session.total_pages,
      progress: Math.round((newPage / session.total_pages) * 100)
    };
  } catch (error) {
    console.error('Error navigating to previous page:', error);
    throw error;
  }
}

/**
 * Complete a page
 */
export async function completePage(sessionId, userId, readingId, pageNumber, audioFilePath, durationSeconds) {
  try {
    const pageProgressId = randomUUID();
    
    await execute(
      `INSERT INTO page_progress (id, session_id, reading_id, user_id, page_number, is_completed, audio_file_path, duration_seconds)
       VALUES ($1, $2, $3, $4, $5, 1, $6, $7)`,
      [pageProgressId, sessionId, readingId, userId, pageNumber, audioFilePath, durationSeconds]
    );

    // Update session pages completed count
    await execute(
      `UPDATE speaking_sessions
       SET pages_completed = pages_completed + 1,
           duration_seconds = duration_seconds + $1,
           updated_at = datetime('now')
       WHERE id = $2 AND user_id = $3`,
      [durationSeconds || 0, sessionId, userId]
    );

    // Check if all pages are completed
    const session = await getSession(sessionId, userId);
    const allPagesCompleted = session.pages_completed + 1 >= session.total_pages;

    return {
      page_progress_id: pageProgressId,
      page_number: pageNumber,
      is_completed: true,
      all_pages_completed: allPagesCompleted
    };
  } catch (error) {
    console.error('Error completing page:', error);
    throw error;
  }
}

/**
 * Get page progress for a session
 */
export async function getPageProgress(sessionId, userId) {
  try {
    const result = await query(
      `SELECT * FROM page_progress WHERE session_id = $1 AND user_id = $2 ORDER BY page_number`,
      [sessionId, userId]
    );

    return result.rows;
  } catch (error) {
    console.error('Error getting page progress:', error);
    throw error;
  }
}

/**
 * Get reading progress percentage
 */
export async function getReadingProgress(sessionId, userId) {
  try {
    const session = await getSession(sessionId, userId);
    const pageProgress = await getPageProgress(sessionId, userId);
    
    const completedPages = pageProgress.filter(p => p.is_completed).length;
    const progress = Math.round((completedPages / session.total_pages) * 100);

    return {
      current_page: session.current_page,
      total_pages: session.total_pages,
      completed_pages: completedPages,
      progress_percentage: progress,
      pages_remaining: session.total_pages - completedPages
    };
  } catch (error) {
    console.error('Error getting reading progress:', error);
    throw error;
  }
}

/**
 * Complete session
 */
export async function completeSession(sessionId, userId, overallScore) {
  try {
    await execute(
      `UPDATE speaking_sessions
       SET status = 'completed',
           overall_score = $1,
           completed_at = datetime('now'),
           updated_at = datetime('now')
       WHERE id = $2 AND user_id = $3`,
      [overallScore, sessionId, userId]
    );

    const session = await getSession(sessionId, userId);
    return session;
  } catch (error) {
    console.error('Error completing session:', error);
    throw error;
  }
}

/**
 * Abandon session
 */
export async function abandonSession(sessionId, userId) {
  try {
    await execute(
      `UPDATE speaking_sessions
       SET status = 'abandoned',
           updated_at = datetime('now')
       WHERE id = $1 AND user_id = $2`,
      [sessionId, userId]
    );

    return { success: true };
  } catch (error) {
    console.error('Error abandoning session:', error);
    throw error;
  }
}

/**
 * Get user's session history
 */
export async function getUserSessions(userId, limit = 20, offset = 0) {
  try {
    const result = await query(
      `SELECT
         s.*,
         r.transcription,
         r.pronunciation_score,
         r.fluency_score,
         r.confidence_score,
         r.grammar_score,
         r.vocabulary_score,
         r.overall_score AS result_overall_score,
         r.speaking_speed,
         r.sentence_accuracy,
         r.tone_analysis,
         r.ai_feedback,
         r.practice_recommendations,
         g.title AS reading_title,
         g.topic AS reading_topic,
         g.content AS paragraph
       FROM speaking_sessions s
       LEFT JOIN speaking_results r ON r.session_id = s.id
       LEFT JOIN generated_readings g
         ON g.language = s.language
        AND g.level = s.level
        AND g.created_at <= s.started_at
       WHERE s.user_id = $1
       GROUP BY s.id
       ORDER BY s.started_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    return result.rows;
  } catch (error) {
    console.error('Error getting user sessions:', error);
    throw error;
  }
}

/**
 * Get session with full details including results
 */
export async function getSessionWithResults(sessionId, userId) {
  try {
    const session = await getSession(sessionId, userId);
    
    const resultsResult = await query(
      `SELECT * FROM speaking_results WHERE session_id = $1`,
      [sessionId]
    );

    const pageProgressResult = await query(
      `SELECT * FROM page_progress WHERE session_id = $1 ORDER BY page_number`,
      [sessionId]
    );

    return {
      session,
      results: resultsResult.rows,
      page_progress: pageProgressResult.rows
    };
  } catch (error) {
    console.error('Error getting session with results:', error);
    throw error;
  }
}

/**
 * Calculate estimated reading time based on content
 */
export function calculateReadingTime(wordCount, wordsPerMinute = 150) {
  const minutes = wordCount / wordsPerMinute;
  return Math.ceil(minutes * 60); // Return in seconds
}

/**
 * Generate page breakdown for content
 */
export function generatePageBreakdown(content, wordsPerPage = 50) {
  const pages = splitContentIntoPages(content, wordsPerPage);
  
  return pages.map((pageContent, index) => ({
    page_number: index + 1,
    content: pageContent,
    word_count: pageContent.split(/\s+/).length,
    estimated_time: calculateReadingTime(pageContent.split(/\s+/).length)
  }));
}

export default {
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
  calculateReadingTime,
  generatePageBreakdown
};
