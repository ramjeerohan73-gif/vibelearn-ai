import { query, execute } from '../config/database.js';
import { randomUUID } from 'crypto';

/**
 * Adaptive Learning Engine Service
 * Manages user speaking profiles and automatic level progression
 */

/**
 * Get or create user speaking profile
 */
export async function getOrCreateProfile(userId, language = 'English') {
  try {
    // Try to get existing profile
    const result = await query(
      `SELECT * FROM user_speaking_profiles WHERE user_id = $1`,
      [userId]
    );

    if (result.rows.length > 0) {
      return result.rows[0];
    }

    // Create new profile for new user
    const profileId = randomUUID();
    await execute(
      `INSERT INTO user_speaking_profiles (id, user_id, language, current_level)
       VALUES ($1, $2, $3, 'beginner')`,
      [profileId, userId, language]
    );

    // Also create user progress entry
    const progressId = randomUUID();
    await execute(
      `INSERT INTO user_progress (id, user_id, profile_id, daily_goal_minutes, weekly_goal_sessions)
       VALUES ($1, $2, $3, 15, 5)`,
      [progressId, userId, profileId]
    );

    const newResult = await query(
      `SELECT * FROM user_speaking_profiles WHERE user_id = $1`,
      [userId]
    );

    return newResult.rows[0];
  } catch (error) {
    console.error('Error getting or creating profile:', error);
    throw error;
  }
}

/**
 * Update profile after session completion
 * Automatically adjusts level based on performance
 */
export async function updateProfileAfterSession(userId, sessionId, overallScore, durationSeconds, wordsCount) {
  try {
    // Get current profile
    const profileResult = await query(
      `SELECT * FROM user_speaking_profiles WHERE user_id = $1`,
      [userId]
    );

    if (profileResult.rows.length === 0) {
      throw new Error('Profile not found');
    }

    const profile = profileResult.rows[0];

    // Calculate new average score
    const totalSessions = profile.total_sessions + 1;
    const currentAverage = profile.average_score || 0;
    const newAverage = Math.round((currentAverage * profile.total_sessions + overallScore) / totalSessions);

    // Update best score
    const newBestScore = Math.max(profile.best_score || 0, overallScore);

    // Calculate new level based on average score
    let newLevel = profile.current_level;
    if (newAverage >= 85) {
      newLevel = 'advanced';
    } else if (newAverage >= 70) {
      newLevel = 'intermediate';
    } else {
      newLevel = 'beginner';
    }

    // Update practice statistics
    const newPracticeMinutes = profile.total_practice_minutes + Math.round(durationSeconds / 60);
    const newWordsPracticed = profile.total_words_practiced + (wordsCount || 0);

    // Update profile
    await execute(
      `UPDATE user_speaking_profiles
       SET current_level = $1,
           total_sessions = $2,
           average_score = $3,
           best_score = $4,
           total_practice_minutes = $5,
           total_words_practiced = $6,
           last_session_date = datetime('now'),
           updated_at = datetime('now')
       WHERE user_id = $7`,
      [newLevel, totalSessions, newAverage, newBestScore, newPracticeMinutes, newWordsPracticed, userId]
    );

    // Update user progress
    await updateUserProgress(userId, durationSeconds);

    // Get updated profile
    const updatedResult = await query(
      `SELECT * FROM user_speaking_profiles WHERE user_id = $1`,
      [userId]
    );

    return {
      profile: updatedResult.rows[0],
      level_up: newLevel !== profile.current_level,
      previous_level: profile.current_level
    };
  } catch (error) {
    console.error('Error updating profile after session:', error);
    throw error;
  }
}

/**
 * Update user progress tracking
 */
export async function updateUserProgress(userId, durationSeconds) {
  try {
    const progressResult = await query(
      `SELECT * FROM user_progress WHERE user_id = $1`,
      [userId]
    );

    if (progressResult.rows.length === 0) {
      return;
    }

    const progress = progressResult.rows[0];
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const lastPracticeDate = progress.last_practice_date ? new Date(progress.last_practice_date).toISOString().split('T')[0] : null;

    // Check if today is a new day
    const isNewDay = lastPracticeDate !== today;

    // Update today's minutes
    const todayMinutes = isNewDay ? Math.round(durationSeconds / 60) : progress.today_minutes + Math.round(durationSeconds / 60);

    // Update week sessions (simplified - assumes week starts on Monday)
    const weekSessions = isNewDay ? 1 : progress.week_sessions + 1;

    // Update month sessions (simplified)
    const monthSessions = isNewDay ? 1 : progress.month_sessions + 1;

    // Update streak
    let currentStreak = progress.current_streak;
    if (lastPracticeDate) {
      const lastDate = new Date(progress.last_practice_date);
      const diffDays = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        currentStreak += 1;
      } else if (diffDays > 1) {
        currentStreak = 1;
      }
    } else {
      currentStreak = 1;
    }

    // Determine next session focus based on performance
    const nextSessionFocus = determineNextSessionFocus(progress, todayMinutes);

    await execute(
      `UPDATE user_progress
       SET today_minutes = $1,
           week_sessions = $2,
           month_sessions = $3,
           current_streak = $4,
           last_practice_date = datetime('now'),
           next_session_focus = $5,
           updated_at = datetime('now')
       WHERE user_id = $6`,
      [todayMinutes, weekSessions, monthSessions, currentStreak, nextSessionFocus, userId]
    );
  } catch (error) {
    console.error('Error updating user progress:', error);
    throw error;
  }
}

/**
 * Determine next session focus based on progress
 */
function determineNextSessionFocus(progress, todayMinutes) {
  const dailyGoal = progress.daily_goal_minutes || 15;
  
  if (todayMinutes >= dailyGoal) {
    return 'Daily goal achieved! Try advanced content tomorrow.';
  } else if (progress.current_streak >= 7) {
    return 'Great streak! Challenge yourself with harder content.';
  } else {
    return 'Continue practicing to build consistency.';
  }
}

/**
 * Get user's current level and recommendations
 */
export async function getUserLevelRecommendation(userId) {
  try {
    const profile = await getOrCreateProfile(userId);
    
    return {
      level: profile.current_level,
      language: profile.language,
      total_sessions: profile.total_sessions,
      average_score: profile.average_score,
      recommended_difficulty: profile.current_level,
      reason: profile.total_sessions === 0 ? 'new_user' : 'based_on_performance'
    };
  } catch (error) {
    console.error('Error getting user level recommendation:', error);
    throw error;
  }
}

/**
 * Track pronunciation errors for targeted practice
 */
export async function trackPronunciationError(userId, word, issue, language) {
  try {
    // Check if error already exists
    const existingResult = await query(
      `SELECT * FROM pronunciation_errors WHERE user_id = $1 AND word = $2 AND language = $3`,
      [userId, word, language]
    );

    if (existingResult.rows.length > 0) {
      // Update existing error
      await execute(
        `UPDATE pronunciation_errors
         SET occurrence_count = occurrence_count + 1,
             last_seen_at = datetime('now'),
             updated_at = datetime('now')
         WHERE id = $1`,
        [existingResult.rows[0].id]
      );
    } else {
      // Create new error entry
      const errorId = randomUUID();
      await execute(
        `INSERT INTO pronunciation_errors (id, user_id, word, issue, language)
         VALUES ($1, $2, $3, $4, $5)`,
        [errorId, userId, word, issue, language]
      );
    }
  } catch (error) {
    console.error('Error tracking pronunciation error:', error);
    throw error;
  }
}

/**
 * Get common pronunciation errors for user
 */
export async function getPronunciationErrors(userId, language, limit = 10) {
  try {
    const result = await query(
      `SELECT * FROM pronunciation_errors
       WHERE user_id = $1 AND language = $2 AND is_corrected = 0
       ORDER BY occurrence_count DESC, last_seen_at DESC
       LIMIT $3`,
      [userId, language, limit]
    );

    return result.rows;
  } catch (error) {
    console.error('Error getting pronunciation errors:', error);
    throw error;
  }
}

/**
 * Mark pronunciation error as corrected
 */
export async function markPronunciationErrorCorrected(errorId) {
  try {
    await execute(
      `UPDATE pronunciation_errors
       SET is_corrected = 1,
           updated_at = datetime('now')
       WHERE id = $1`,
      [errorId]
    );
  } catch (error) {
    console.error('Error marking pronunciation error as corrected:', error);
    throw error;
  }
}

export default {
  getOrCreateProfile,
  updateProfileAfterSession,
  updateUserProgress,
  getUserLevelRecommendation,
  trackPronunciationError,
  getPronunciationErrors,
  markPronunciationErrorCorrected
};
