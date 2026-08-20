/**
 * Session Analysis Service
 * Tracks and analyzes Voice Tutor session data including duration, completion, and interaction
 */

import { query, execute, generateId } from '../database/db.js';

/**
 * Record a new Voice Tutor session
 */
export async function recordSession(sessionData) {
  try {
    const {
      userId,
      sessionId,
      sessionType,
      questionId,
      topicId,
      planId,
      dayNumber,
      startTime,
      endTime,
      duration,
      completionRate,
      voiceScores
    } = sessionData;

    const sessionRecordId = generateId();
    const now = new Date().toISOString();

    await execute(
      `INSERT INTO voice_tutor_sessions (
        id, user_id, session_id, session_type, question_id, topic_id, 
        plan_id, day_number, start_time, end_time, duration_seconds,
        completion_rate, voice_knowledge_score, voice_speaking_score,
        voice_accuracy_score, voice_confidence_score, voice_final_score,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sessionRecordId,
        userId,
        sessionId,
        sessionType,
        questionId || null,
        topicId || null,
        planId || null,
        dayNumber || null,
        startTime,
        endTime || null,
        duration || 0,
        completionRate || 0,
        voiceScores?.knowledge || null,
        voiceScores?.speaking || null,
        voiceScores?.accuracy || null,
        voiceScores?.confidence || null,
        voiceScores?.final || null,
        now,
        now
      ]
    );

    return { success: true, sessionId: sessionRecordId };
  } catch (error) {
    console.error('Record session error:', error);
    throw new Error(`Failed to record session: ${error.message}`);
  }
}

/**
 * Get session analytics for a user
 */
export async function getSessionAnalytics(userId, options = {}) {
  try {
    const { limit = 30, startDate, endDate, sessionType } = options;
    
    let queryStr = `
      SELECT * FROM voice_tutor_sessions 
      WHERE user_id = ?
    `;
    const params = [userId];
    
    if (startDate) {
      queryStr += ` AND start_time >= ?`;
      params.push(startDate);
    }
    
    if (endDate) {
      queryStr += ` AND start_time <= ?`;
      params.push(endDate);
    }
    
    if (sessionType) {
      queryStr += ` AND session_type = ?`;
      params.push(sessionType);
    }
    
    queryStr += ` ORDER BY start_time DESC LIMIT ?`;
    params.push(limit);
    
    const result = await query(queryStr, params);
    
    return {
      success: true,
      sessions: result.rows,
      totalSessions: result.rows.length
    };
  } catch (error) {
    console.error('Get session analytics error:', error);
    throw new Error(`Failed to get session analytics: ${error.message}`);
  }
}

/**
 * Calculate aggregate session statistics
 */
export async function getSessionStatistics(userId, period = '7d') {
  try {
    const now = new Date();
    let startDate;
    
    switch (period) {
      case '1d':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }
    
    const startDateStr = startDate.toISOString();
    
    const stats = await query(
      `SELECT 
        COUNT(*) as total_sessions,
        AVG(duration_seconds) as avg_duration,
        SUM(duration_seconds) as total_duration,
        AVG(completion_rate) as avg_completion_rate,
        AVG(voice_knowledge_score) as avg_knowledge_score,
        AVG(voice_speaking_score) as avg_speaking_score,
        AVG(voice_accuracy_score) as avg_accuracy_score,
        AVG(voice_confidence_score) as avg_confidence_score,
        AVG(voice_final_score) as avg_final_score,
        COUNT(CASE WHEN session_type = 'question_practice' THEN 1 END) as question_sessions,
        COUNT(CASE WHEN session_type = 'topic_review' THEN 1 END) as topic_sessions,
        COUNT(CASE WHEN session_type = 'general_chat' THEN 1 END) as chat_sessions
       FROM voice_tutor_sessions 
       WHERE user_id = ? AND start_time >= ?`,
      [userId, startDateStr]
    );
    
    const statsData = stats.rows[0] || {};
    
    return {
      success: true,
      period,
      statistics: {
        totalSessions: statsData.total_sessions || 0,
        avgDuration: Math.round(statsData.avg_duration || 0),
        totalDuration: Math.round(statsData.total_duration || 0),
        avgCompletionRate: Math.round((statsData.avg_completion_rate || 0) * 100) / 100,
        avgVoiceScores: {
          knowledge: Math.round((statsData.avg_knowledge_score || 0) * 100) / 100,
          speaking: Math.round((statsData.avg_speaking_score || 0) * 100) / 100,
          accuracy: Math.round((statsData.avg_accuracy_score || 0) * 100) / 100,
          confidence: Math.round((statsData.avg_confidence_score || 0) * 100) / 100,
          final: Math.round((statsData.avg_final_score || 0) * 100) / 100
        },
        sessionBreakdown: {
          questionPractice: statsData.question_sessions || 0,
          topicReview: statsData.topic_sessions || 0,
          generalChat: statsData.chat_sessions || 0
        }
      }
    };
  } catch (error) {
    console.error('Get session statistics error:', error);
    throw new Error(`Failed to get session statistics: ${error.message}`);
  }
}

/**
 * Get session trends over time
 */
export async function getSessionTrends(userId, days = 30) {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const startDateStr = startDate.toISOString();
    
    const trends = await query(
      `SELECT 
        DATE(start_time) as date,
        COUNT(*) as sessions,
        AVG(duration_seconds) as avg_duration,
        AVG(completion_rate) as avg_completion_rate,
        AVG(voice_final_score) as avg_score
       FROM voice_tutor_sessions 
       WHERE user_id = ? AND start_time >= ?
       GROUP BY DATE(start_time)
       ORDER BY date ASC`,
      [userId, startDateStr]
    );
    
    return {
      success: true,
      trends: trends.rows,
      period: `${days} days`
    };
  } catch (error) {
    console.error('Get session trends error:', error);
    throw new Error(`Failed to get session trends: ${error.message}`);
  }
}

/**
 * Identify learning patterns from session data
 */
export async function analyzeLearningPatterns(userId) {
  try {
    const stats = await getSessionStatistics(userId, '30d');
    const recentSessions = await getSessionAnalytics(userId, { limit: 50 });
    
    const patterns = {
      bestTimeOfDay: null,
      mostProductiveDay: null,
      averageSessionLength: stats.statistics.avgDuration,
      completionRate: stats.statistics.avgCompletionRate,
      preferredSessionType: null,
      improvingAreas: [],
      strongAreas: []
    };
    
    // Find best time of day
    const timeDistribution = {};
    recentSessions.sessions.forEach(session => {
      const hour = new Date(session.start_time).getHours();
      const timeSlot = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
      timeDistribution[timeSlot] = (timeDistribution[timeSlot] || 0) + 1;
    });
    
    const bestTime = Object.entries(timeDistribution).sort((a, b) => b[1] - a[1])[0];
    if (bestTime) {
      patterns.bestTimeOfDay = bestTime[0];
    }
    
    // Find most productive day
    const dayDistribution = {};
    recentSessions.sessions.forEach(session => {
      const dayName = new Date(session.start_time).toLocaleDateString('en-US', { weekday: 'long' });
      dayDistribution[dayName] = (dayDistribution[dayName] || 0) + 1;
    });
    
    const bestDay = Object.entries(dayDistribution).sort((a, b) => b[1] - a[1])[0];
    if (bestDay) {
      patterns.mostProductiveDay = bestDay[0];
    }
    
    // Find preferred session type
    const sessionTypeCounts = stats.statistics.sessionBreakdown;
    const preferredType = Object.entries(sessionTypeCounts).sort((a, b) => b[1] - a[1])[0];
    if (preferredType && preferredType[1] > 0) {
      patterns.preferredSessionType = preferredType[0];
    }
    
    // Identify improving and strong areas based on voice scores
    const avgScores = stats.statistics.avgVoiceScores;
    if (avgScores.knowledge < 60) patterns.improvingAreas.push('knowledge');
    if (avgScores.speaking < 60) patterns.improvingAreas.push('speaking');
    if (avgScores.accuracy < 60) patterns.improvingAreas.push('accuracy');
    if (avgScores.confidence < 60) patterns.improvingAreas.push('confidence');
    
    if (avgScores.knowledge >= 80) patterns.strongAreas.push('knowledge');
    if (avgScores.speaking >= 80) patterns.strongAreas.push('speaking');
    if (avgScores.accuracy >= 80) patterns.strongAreas.push('accuracy');
    if (avgScores.confidence >= 80) patterns.strongAreas.push('confidence');
    
    return {
      success: true,
      patterns
    };
  } catch (error) {
    console.error('Analyze learning patterns error:', error);
    throw new Error(`Failed to analyze learning patterns: ${error.message}`);
  }
}
