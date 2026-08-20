/**
 * Revision Engine Service
 * Implements spaced repetition based on difficulty and performance strength
 */

import { query, execute, generateId } from '../database/db.js';

/**
 * Spaced repetition intervals (in days) based on difficulty and performance
 */
const SPACED_REPETITION_INTERVALS = {
  easy: {
    strong: [7, 14, 30, 60, 120],      // Strong performance on easy questions
    weak: [3, 7, 14, 30, 60]            // Weak performance on easy questions
  },
  medium: {
    strong: [5, 10, 20, 40, 80],
    weak: [2, 5, 10, 20, 40]
  },
  hard: {
    strong: [3, 7, 14, 30, 60],
    weak: [1, 3, 7, 14, 30]             // Frequent review for hard questions with weak performance
  }
};

/**
 * Calculate next revision date based on performance
 */
export function calculateNextRevisionDate(difficulty, performanceScore, previousRevisions = 0) {
  const strength = performanceScore >= 75 ? 'strong' : 'weak';
  const intervals = SPACED_REPETITION_INTERVALS[difficulty]?.[strength] || SPACED_REPETITION_INTERVALS.medium.weak;
  
  const intervalIndex = Math.min(previousRevisions, intervals.length - 1);
  const intervalDays = intervals[intervalIndex];
  
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + intervalDays);
  
  return {
    nextRevisionDate: nextDate.toISOString(),
    intervalDays,
    strength,
    previousRevisions
  };
}

/**
 * Create revision schedule for completed questions/topics
 */
export async function createRevisionSchedule(planId, userId) {
  try {
    const now = new Date().toISOString();
    
    // Get completed questions with their performance data
    const completedQuestions = await query(
      `SELECT 
        sq.id as question_id,
        sq.question_number,
        sq.difficulty,
        sq.question_text,
        sdq.day_id,
        sd.completed_at,
        st.voice_final_score as performance_score
       FROM study_questions sq
       INNER JOIN study_day_questions sdq ON sq.id = sdq.question_id
       INNER JOIN study_days sd ON sdq.day_id = sd.id
       LEFT JOIN study_tasks st ON sd.id = st.day_id
       WHERE sq.plan_id = ? AND sd.status = 'completed'
       ORDER BY sd.completed_at ASC`,
      [planId]
    );
    
    const revisionSchedule = [];
    
    for (const question of completedQuestions.rows) {
      const difficulty = question.difficulty || 'medium';
      const performanceScore = question.performance_score || 70;
      
      // Check existing revision count
      const existingRevisions = await query(
        `SELECT COUNT(*) as count FROM revision_schedule 
         WHERE question_id = ? AND status = 'completed'`,
        [question.question_id]
      );
      
      const previousRevisions = existingRevisions.rows[0]?.count || 0;
      
      const revisionInfo = calculateNextRevisionDate(difficulty, performanceScore, previousRevisions);
      
      // Check if revision already scheduled
      const existingSchedule = await query(
        `SELECT * FROM revision_schedule 
         WHERE question_id = ? AND status = 'pending'`,
        [question.question_id]
      );
      
      if (existingSchedule.rows.length === 0) {
        // Create new revision schedule entry
        const revisionId = generateId();
        await execute(
          `INSERT INTO revision_schedule (
            id, plan_id, user_id, question_id, question_number,
            difficulty, performance_score, scheduled_date,
            interval_days, strength, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
          [
            revisionId,
            planId,
            userId,
            question.question_id,
            question.question_number,
            difficulty,
            performanceScore,
            revisionInfo.nextRevisionDate,
            revisionInfo.intervalDays,
            revisionInfo.strength,
            now,
            now
          ]
        );
        
        revisionSchedule.push({
          questionId: question.question_id,
          questionNumber: question.question_number,
          scheduledDate: revisionInfo.nextRevisionDate,
          intervalDays: revisionInfo.intervalDays,
          difficulty,
          performanceScore
        });
      }
    }
    
    return {
      success: true,
      revisionSchedule,
      totalScheduled: revisionSchedule.length
    };
  } catch (error) {
    console.error('Create revision schedule error:', error);
    throw new Error(`Failed to create revision schedule: ${error.message}`);
  }
}

/**
 * Get due revisions for a user
 */
export async function getDueRevisions(userId, planId = null) {
  try {
    const now = new Date().toISOString();
    
    let queryStr = `
      SELECT 
        rs.*,
        sq.question_text,
        sq.difficulty as original_difficulty
      FROM revision_schedule rs
      INNER JOIN study_questions sq ON rs.question_id = sq.id
      WHERE rs.user_id = ? 
        AND rs.status = 'pending'
        AND rs.scheduled_date <= ?
    `;
    const params = [userId, now];
    
    if (planId) {
      queryStr += ` AND rs.plan_id = ?`;
      params.push(planId);
    }
    
    queryStr += ` ORDER BY rs.scheduled_date ASC`;
    
    const result = await query(queryStr, params);
    
    return {
      success: true,
      dueRevisions: result.rows,
      totalDue: result.rows.length
    };
  } catch (error) {
    console.error('Get due revisions error:', error);
    throw new Error(`Failed to get due revisions: ${error.message}`);
  }
}

/**
 * Mark revision as completed and schedule next one
 */
export async function completeRevision(revisionId, performanceScore) {
  try {
    const now = new Date().toISOString();
    
    // Get revision details
    const revision = await query(
      `SELECT * FROM revision_schedule WHERE id = ?`,
      [revisionId]
    );
    
    if (revision.rows.length === 0) {
      throw new Error('Revision not found');
    }
    
    const revisionData = revision.rows[0];
    
    // Mark current revision as completed
    await execute(
      `UPDATE revision_schedule 
       SET status = 'completed', 
           completed_at = ?,
           performance_score = ?,
           updated_at = ?
       WHERE id = ?`,
      [now, performanceScore, now, revisionId]
    );
    
    // Calculate and schedule next revision
    const nextRevisionInfo = calculateNextRevisionDate(
      revisionData.difficulty,
      performanceScore,
      revisionData.previous_revisions + 1
    );
    
    const nextRevisionId = generateId();
    await execute(
      `INSERT INTO revision_schedule (
        id, plan_id, user_id, question_id, question_number,
        difficulty, performance_score, scheduled_date,
        interval_days, strength, previous_revisions, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
      [
        nextRevisionId,
        revisionData.plan_id,
        revisionData.user_id,
        revisionData.question_id,
        revisionData.question_number,
        revisionData.difficulty,
        performanceScore,
        nextRevisionInfo.nextRevisionDate,
        nextRevisionInfo.intervalDays,
        nextRevisionInfo.strength,
        revisionData.previous_revisions + 1,
        now,
        now
      ]
    );
    
    return {
      success: true,
      nextRevisionDate: nextRevisionInfo.nextRevisionDate,
      intervalDays: nextRevisionInfo.intervalDays
    };
  } catch (error) {
    console.error('Complete revision error:', error);
    throw new Error(`Failed to complete revision: ${error.message}`);
  }
}

/**
 * Get revision statistics for a user
 */
export async function getRevisionStatistics(userId, planId = null) {
  try {
    let queryStr = `
      SELECT 
        COUNT(*) as total_revisions,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_revisions,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_revisions,
        AVG(CASE WHEN status = 'completed' THEN performance_score ELSE NULL END) as avg_performance_score,
        COUNT(DISTINCT question_id) as unique_questions_revised
      FROM revision_schedule
      WHERE user_id = ?
    `;
    const params = [userId];
    
    if (planId) {
      queryStr += ` AND plan_id = ?`;
      params.push(planId);
    }
    
    const result = await query(queryStr, params);
    const stats = result.rows[0];
    
    // Get breakdown by difficulty
    const difficultyBreakdown = await query(
      `SELECT 
        difficulty,
        COUNT(*) as count,
        AVG(CASE WHEN status = 'completed' THEN performance_score ELSE NULL END) as avg_score
       FROM revision_schedule
       WHERE user_id = ? ${planId ? 'AND plan_id = ?' : ''}
       GROUP BY difficulty`,
      planId ? [userId, planId] : [userId]
    );
    
    return {
      success: true,
      statistics: {
        totalRevisions: stats.total_revisions || 0,
        completedRevisions: stats.completed_revisions || 0,
        pendingRevisions: stats.pending_revisions || 0,
        avgPerformanceScore: Math.round((stats.avg_performance_score || 0) * 100) / 100,
        uniqueQuestionsRevised: stats.unique_questions_revised || 0,
        difficultyBreakdown: difficultyBreakdown.rows
      }
    };
  } catch (error) {
    console.error('Get revision statistics error:', error);
    throw new Error(`Failed to get revision statistics: ${error.message}`);
  }
}

/**
 * Adjust revision interval based on performance
 * Call this when a user performs better or worse than expected
 */
export async function adjustRevisionInterval(revisionId, newIntervalDays, reason) {
  try {
    const now = new Date().toISOString();
    
    // Get current revision
    const revision = await query(
      `SELECT * FROM revision_schedule WHERE id = ? AND status = 'pending'`,
      [revisionId]
    );
    
    if (revision.rows.length === 0) {
      throw new Error('Pending revision not found');
    }
    
    const revisionData = revision.rows[0];
    
    // Calculate new scheduled date
    const newScheduledDate = new Date();
    newScheduledDate.setDate(newScheduledDate.getDate() + newIntervalDays);
    
    // Update revision
    await execute(
      `UPDATE revision_schedule 
       SET scheduled_date = ?,
           interval_days = ?,
           adjustment_reason = ?,
           updated_at = ?
       WHERE id = ?`,
      [newScheduledDate.toISOString(), newIntervalDays, reason, now, revisionId]
    );
    
    return {
      success: true,
      newScheduledDate: newScheduledDate.toISOString(),
      newIntervalDays,
      reason
    };
  } catch (error) {
    console.error('Adjust revision interval error:', error);
    throw new Error(`Failed to adjust revision interval: ${error.message}`);
  }
}
