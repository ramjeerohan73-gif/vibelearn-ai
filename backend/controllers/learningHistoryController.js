import { query, execute } from '../config/database.js';
import { randomUUID } from 'crypto';

/**
 * Get or create user learning history
 */
export async function getUserLearningHistory(req, res) {
  try {
    const userId = req.user.id;

    // Try to get existing history
    const result = await query(
      `SELECT * FROM user_learning_history WHERE user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      // Create new history for new user
      const historyId = randomUUID();
      await execute(
        `INSERT INTO user_learning_history (id, user_id, current_difficulty, current_mode)
         VALUES ($1, $2, 'beginner', 'basic')`,
        [historyId, userId]
      );

      const newResult = await query(
        `SELECT * FROM user_learning_history WHERE user_id = $1`,
        [userId]
      );

      return res.json({
        success: true,
        data: newResult.rows[0]
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching user learning history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch learning history'
    });
  }
}

/**
 * Update user learning history after session completion
 */
export async function updateLearningHistory(req, res) {
  try {
    const userId = req.user.id;
    const { sessionId, overall_score, duration_seconds, words_count } = req.body;

    // Get current history
    const historyResult = await query(
      `SELECT * FROM user_learning_history WHERE user_id = $1`,
      [userId]
    );

    if (historyResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Learning history not found'
      });
    }

    const history = historyResult.rows[0];

    // Calculate new difficulty based on performance
    let newDifficulty = history.current_difficulty;
    let newMode = history.current_mode;

    if (overall_score >= 85) {
      newDifficulty = 'advanced';
      newMode = 'advanced';
    } else if (overall_score >= 70) {
      newDifficulty = 'intermediate';
      newMode = 'intermediate';
    } else {
      newDifficulty = 'beginner';
      newMode = 'basic';
    }

    // Calculate new average score
    const totalSessions = history.total_sessions + 1;
    const currentAverage = history.average_score || 0;
    const newAverage = Math.round((currentAverage * history.total_sessions + overall_score) / totalSessions);

    // Update best score
    const newBestScore = Math.max(history.best_score || 0, overall_score);

    // Update practice minutes
    const newPracticeMinutes = history.total_practice_minutes + Math.round(duration_seconds / 60);

    // Update learning history
    await execute(
      `UPDATE user_learning_history 
       SET current_difficulty = $1,
           current_mode = $2,
           total_sessions = $3,
           average_score = $4,
           best_score = $5,
           sessions_completed = sessions_completed + 1,
           total_practice_minutes = $6,
           words_practiced = words_practiced + $7,
           last_practice_at = datetime('now'),
           updated_at = datetime('now')
       WHERE user_id = $8`,
      [newDifficulty, newMode, totalSessions, newAverage, newBestScore, newPracticeMinutes, words_count || 0, userId]
    );

    // Get updated history
    const updatedResult = await query(
      `SELECT * FROM user_learning_history WHERE user_id = $1`,
      [userId]
    );

    res.json({
      success: true,
      data: updatedResult.rows[0],
      level_up: newDifficulty !== history.current_difficulty
    });
  } catch (error) {
    console.error('Error updating learning history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update learning history'
    });
  }
}

/**
 * Get user's recommended difficulty
 */
export async function getRecommendedDifficulty(req, res) {
  try {
    const userId = req.user.id;

    const result = await query(
      `SELECT current_difficulty, current_mode, average_score, total_sessions 
       FROM user_learning_history 
       WHERE user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      // New user - return beginner
      return res.json({
        success: true,
        data: {
          difficulty: 'beginner',
          mode: 'basic',
          reason: 'new_user'
        }
      });
    }

    const history = result.rows[0];

    res.json({
      success: true,
      data: {
        difficulty: history.current_difficulty,
        mode: history.current_mode,
        average_score: history.average_score,
        total_sessions: history.total_sessions,
        reason: 'based_on_performance'
      }
    });
  } catch (error) {
    console.error('Error getting recommended difficulty:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get recommended difficulty'
    });
  }
}
