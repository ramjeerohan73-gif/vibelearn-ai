import { query, execute } from '../config/database.js';
import { config } from '../config/studyPlanConfig.js';
import crypto from 'crypto';

/**
 * Study Plan Service V2
 * Handles study-plan generation and persistence.
 * - Individual topic storage (not JSON)
 * - 3 topics per day automatically
 * - Pending topic carry forward
 * - Individual voice scores (Knowledge, Speaking, Accuracy, Confidence, Final)
 */

function generateId() {
  return crypto.randomUUID();
}

/**
 * Ensure user exists in database
 */
async function ensureUserExists(userId) {
  try {
    const result = await query(
      `SELECT id FROM users WHERE id = ?`,
      [userId]
    );
    
    if (result.rows.length === 0) {
      await execute(
        `INSERT INTO users (id, firebase_uid, full_name, email, role, account_type, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          userId,
          'Demo Student',
          `${userId}@demo.local`,
          'student',
          'premium',
          'active',
          new Date().toISOString(),
          new Date().toISOString()
        ]
      );
    }
  } catch (error) {
    console.error('Error ensuring user exists:', error);
  }
}

/**
 * Sanitize input to prevent injection attacks
 */
function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .trim()
    .substring(0, 10000);
}

/**
 * Remove duplicate topics
 */
function removeDuplicateTopics(topics) {
  const seen = new Set();
  const unique = [];
  
  for (const topic of topics) {
    const normalized = topic.title.toLowerCase().trim();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      unique.push(topic);
    }
  }
  
  return unique;
}

/**
 * Validate topics array
 */
function validateTopics(topics) {
  if (!Array.isArray(topics)) {
    throw new Error('Topics must be an array');
  }
  
  if (topics.length === 0) {
    throw new Error('At least one topic is required');
  }
  
  if (topics.length > 500) {
    throw new Error('Maximum 500 topics allowed');
  }
  
  const sanitized = topics.map(topic => {
    const title = sanitizeInput(topic.title || topic);
    if (!title || title.length < 2) {
      throw new Error('Each topic must have a valid title');
    }
    return {
      title,
      description: sanitizeInput(topic.description || ''),
      difficulty: topic.difficulty || 'medium'
    };
  });
  
  return removeDuplicateTopics(sanitized);
}

/**
 * Check if user already has an active study plan
 */
async function getActiveStudyPlan(userId) {
  try {
    const result = await query(
      `SELECT * FROM study_plans WHERE user_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1`,
      [userId]
    );
    
    if (result.rows.length > 0) {
      return result.rows[0];
    }
    return null;
  } catch (error) {
    console.error('Error checking active plan:', error);
    return null;
  }
}

/**
 * Create study plan in database (V2 - Individual topic storage, 3 topics per day)
 */
export async function createStudyPlan(userId, title, description, topics) {
  try {
    // Check if user already has an active plan
    const existingPlan = await getActiveStudyPlan(userId);
    if (existingPlan) {
      return {
        success: true,
        planId: existingPlan.id,
        title: existingPlan.title,
        totalTopics: existingPlan.total_topics,
        durationDays: existingPlan.duration_days,
        tasks: existingPlan.total_tasks,
        existing: true,
        message: 'Loaded existing study plan'
      };
    }

    // Validate inputs (no durationDays - auto-calculated)
    const sanitizedTopics = validateTopics(topics);
    const sanitizedTitle = sanitizeInput(title || 'Study Plan');
    const sanitizedDescription = sanitizeInput(description || '');

    // Ensure user exists
    await ensureUserExists(userId);

    // Calculate duration using centralized config
    const durationDays = Math.ceil(sanitizedTopics.length / config.TOPICS_PER_DAY);

    // Create study plan record
    const planId = generateId();
    const now = new Date().toISOString();
    
    await execute(
      `INSERT INTO study_plans (id, user_id, title, description, duration_days, total_topics, total_tasks, completed_tasks, status, generation_metadata, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        planId,
        userId,
        sanitizedTitle,
        sanitizedDescription,
        durationDays,
        sanitizedTopics.length,
        sanitizedTopics.length,
        0,
        'active',
        JSON.stringify({
          generatedAt: now,
          model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
          topicCount: sanitizedTopics.length,
          topicsPerDay: config.TOPICS_PER_DAY,
          durationDays
        }),
        now,
        now
      ]
    );

    // Insert topics individually
    const topicIds = [];
    for (let i = 0; i < sanitizedTopics.length; i++) {
      const topicId = generateId();
      await execute(
        `INSERT INTO study_topics (id, plan_id, user_id, topic_name, topic_order, subject, difficulty, estimated_minutes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          topicId,
          planId,
          userId,
          sanitizedTopics[i].title,
          i + 1,
          'General',
          sanitizedTopics[i].difficulty,
          45,
          now
        ]
      );
      topicIds.push(topicId);
    }

    // Create daily tasks using centralized config
    const startDate = new Date();
    let taskCount = 0;
    
    for (let day = 1; day <= durationDays; day++) {
      const scheduledDate = new Date(startDate);
      scheduledDate.setDate(scheduledDate.getDate() + (day - 1));
      
      const startIndex = (day - 1) * config.TOPICS_PER_DAY;
      const dayTopicIds = topicIds.slice(startIndex, startIndex + config.TOPICS_PER_DAY);
      
      if (dayTopicIds.length === 0) break;
      
      const taskId = generateId();
      
      await execute(
        `INSERT INTO study_tasks (id, plan_id, user_id, day_number, scheduled_date, status, topic_1_id, topic_2_id, topic_3_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          taskId,
          planId,
          userId,
          day,
          scheduledDate.toISOString().split('T')[0],
          'pending',
          dayTopicIds[0] || null,
          dayTopicIds[1] || null,
          dayTopicIds[2] || null,
          now,
          now
        ]
      );
      
      taskCount++;
    }

    // Create progress score record
    const progressId = generateId();
    await execute(
      `INSERT INTO progress_scores (id, user_id, plan_id, total_study_time_seconds, completed_tasks, average_voice_knowledge_score, average_voice_speaking_score, average_voice_accuracy_score, average_voice_confidence_score, average_voice_final_score, current_streak_days, longest_streak_days, total_plans_completed, total_tasks_completed, last_updated)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [progressId, userId, planId, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, now]
    );

    return {
      success: true,
      planId,
      title: sanitizedTitle,
      totalTopics: sanitizedTopics.length,
      durationDays,
      tasks: taskCount,
      existing: false
    };
  } catch (error) {
    console.error('Study plan creation error:', error);
    throw new Error(`Failed to create study plan: ${error.message}`);
  }
}

/**
 * Get user's study plans
 */
export async function getUserStudyPlans(userId) {
  try {
    const result = await query(
      `SELECT * FROM study_plans WHERE user_id = ? AND status != 'deleted' ORDER BY created_at DESC`,
      [userId]
    );
    
    return result.rows.map(plan => ({
      ...plan,
      generation_metadata: plan.generation_metadata ? JSON.parse(plan.generation_metadata) : null
    }));
  } catch (error) {
    console.error('Get study plans error:', error);
    throw new Error('Failed to retrieve study plans');
  }
}

/**
 * Get study plan details with tasks and topics
 */
export async function getStudyPlanById(planId, userId) {
  try {
    const planResult = await query(
      `SELECT * FROM study_plans WHERE id = ? AND user_id = ?`,
      [planId, userId]
    );
    
    if (planResult.rows.length === 0) {
      throw new Error('Study plan not found');
    }
    
    const plan = planResult.rows[0];
    
    // Get tasks with topic details
    const tasksResult = await query(
      `SELECT 
        st.*,
        t1.topic_name as topic_1_name,
        t2.topic_name as topic_2_name,
        t3.topic_name as topic_3_name
       FROM study_tasks st
       LEFT JOIN study_topics t1 ON st.topic_1_id = t1.id
       LEFT JOIN study_topics t2 ON st.topic_2_id = t2.id
       LEFT JOIN study_topics t3 ON st.topic_3_id = t3.id
       WHERE st.plan_id = ? AND st.user_id = ?
       ORDER BY st.day_number`,
      [planId, userId]
    );
    
    return {
      ...plan,
      generation_metadata: plan.generation_metadata ? JSON.parse(plan.generation_metadata) : null,
      tasks: tasksResult.rows.map(task => ({
        id: task.id,
        dayNumber: task.day_number,
        scheduledDate: task.scheduled_date,
        status: task.status,
        topics: [
          task.topic_1_name,
          task.topic_2_name,
          task.topic_3_name
        ].filter(Boolean),
        voiceScores: {
          knowledge: task.voice_knowledge_score,
          speaking: task.voice_speaking_score,
          accuracy: task.voice_accuracy_score,
          confidence: task.voice_confidence_score,
          final: task.voice_final_score
        }
      }))
    };
  } catch (error) {
    console.error('Get study plan error:', error);
    throw new Error('Failed to retrieve study plan');
  }
}

/**
 * Get tasks for a specific date with pending carry forward
 */
export async function getTasksByDate(userId, date) {
  try {
    const result = await query(
      `SELECT 
        st.*,
        t1.topic_name as topic_1_name,
        t2.topic_name as topic_2_name,
        t3.topic_name as topic_3_name
       FROM study_tasks st
       LEFT JOIN study_topics t1 ON st.topic_1_id = t1.id
       LEFT JOIN study_topics t2 ON st.topic_2_id = t2.id
       LEFT JOIN study_topics t3 ON st.topic_3_id = t3.id
       WHERE st.user_id = ? AND st.scheduled_date = ? AND st.status != 'deleted'
       ORDER BY st.day_number`,
      [userId, date]
    );
    
    return result.rows.map(task => ({
      id: task.id,
      planId: task.plan_id,
      dayNumber: task.day_number,
      scheduledDate: task.scheduled_date,
      status: task.status,
      topics: [
        task.topic_1_name,
        task.topic_2_name,
        task.topic_3_name
      ].filter(Boolean),
      voiceScores: {
        knowledge: task.voice_knowledge_score,
        speaking: task.voice_speaking_score,
        accuracy: task.voice_accuracy_score,
        confidence: task.voice_confidence_score,
        final: task.voice_final_score
      }
    }));
  } catch (error) {
    console.error('Get tasks by date error:', error);
    throw new Error('Failed to retrieve tasks');
  }
}

/**
 * 24-hour refresh - auto-refresh status and recalculate progress
 * Should be called daily (e.g., via cron job) to update day statuses
 * Handles both topic-based (study_tasks) and question-based (study_days) plans
 */
export async function refreshDailyStatus(userId) {
  try {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    
    // Get all active plans for user
    const plans = await query(
      `SELECT * FROM study_plans WHERE user_id = ? AND status = 'active'`,
      [userId]
    );
    
    const results = [];
    
    for (const plan of plans.rows) {
      const planType = plan.plan_type || 'topic'; // Default to topic for backward compatibility
      
      if (planType === 'question') {
        // Question-based plans use study_days table
        const days = await query(
          `SELECT * FROM study_days WHERE plan_id = ? ORDER BY day_number`,
          [plan.id]
        );
        
        let daysUpdated = 0;
        
        for (const day of days.rows) {
          // Calculate scheduled date for this day (day 1 = plan created date)
          const planCreatedDate = new Date(plan.created_at);
          const scheduledDate = new Date(planCreatedDate);
          scheduledDate.setDate(scheduledDate.getDate() + (day.day_number - 1));
          const scheduledDateStr = scheduledDate.toISOString().split('T')[0];
          
          // If scheduled date is before today and status is still pending, mark as missed
          if (scheduledDateStr < today && day.status === 'pending') {
            await handleMissedDay(plan.id, userId, day.day_number);
            daysUpdated++;
          }
          
          // If scheduled date is today and status is locked, unlock it
          if (scheduledDateStr === today && day.status === 'locked') {
            await execute(
              `UPDATE study_days SET status = 'pending', updated_at = ? WHERE id = ?`,
              [now.toISOString(), day.id]
            );
            daysUpdated++;
          }
          
          // If scheduled date is in future and status is not locked, lock it
          if (scheduledDateStr > today && day.status !== 'locked') {
            await execute(
              `UPDATE study_days SET status = 'locked', updated_at = ? WHERE id = ?`,
              [now.toISOString(), day.id]
            );
            daysUpdated++;
          }
        }
        
        // Recalculate plan progress
        await recalculatePlanProgress(plan.id, userId);
        
        results.push({
          planId: plan.id,
          planType,
          daysUpdated
        });
      } else {
        // Topic-based plans use study_tasks table
        const tasks = await query(
          `SELECT * FROM study_tasks WHERE plan_id = ? ORDER BY day_number`,
          [plan.id]
        );
        
        let tasksUpdated = 0;
        
        for (const task of tasks.rows) {
          // Calculate scheduled date for this task
          const scheduledDate = new Date(task.scheduled_date);
          const scheduledDateStr = scheduledDate.toISOString().split('T')[0];
          
          // If scheduled date is before today and status is still pending, mark as missed
          if (scheduledDateStr < today && task.status === 'pending') {
            await execute(
              `UPDATE study_tasks SET status = 'missed', updated_at = ? WHERE id = ?`,
              [now.toISOString(), task.id]
            );
            tasksUpdated++;
          }
          
          // If scheduled date is today and status is locked, unlock it
          if (scheduledDateStr === today && task.status === 'locked') {
            await execute(
              `UPDATE study_tasks SET status = 'pending', updated_at = ? WHERE id = ?`,
              [now.toISOString(), task.id]
            );
            tasksUpdated++;
          }
          
          // If scheduled date is in future and status is not locked, lock it
          if (scheduledDateStr > today && task.status !== 'locked') {
            await execute(
              `UPDATE study_tasks SET status = 'locked', updated_at = ? WHERE id = ?`,
              [now.toISOString(), task.id]
            );
            tasksUpdated++;
          }
        }
        
        // Recalculate plan progress
        await recalculatePlanProgress(plan.id, userId);
        
        results.push({
          planId: plan.id,
          planType,
          tasksUpdated
        });
      }
    }
    
    return { success: true, results };
  } catch (error) {
    console.error('Daily refresh error:', error);
    throw new Error(`Failed to refresh daily status: ${error.message}`);
  }
}

/**
 * Recalculate plan progress based on completed days
 */
async function recalculatePlanProgress(planId, userId) {
  try {
    const now = new Date().toISOString();
    
    // Get total days and completed days
    const stats = await query(
      `SELECT 
        COUNT(*) as total_days,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_days,
        SUM(CASE WHEN status = 'missed' THEN 1 ELSE 0 END) as missed_days
       FROM study_days WHERE plan_id = ?`,
      [planId]
    );
    
    const statsData = stats.rows[0];
    const totalDays = statsData.total_days || 0;
    const completedDays = statsData.completed_days || 0;
    const missedDays = statsData.missed_days || 0;
    
    // Calculate completion percentage
    const completionPercentage = totalDays > 0 ? (completedDays / totalDays) * 100 : 0;
    
    // Update plan
    await execute(
      `UPDATE study_plans 
       SET completed_tasks = ?, 
           completion_percentage = ?,
           updated_at = ?
       WHERE id = ?`,
      [completedDays, completionPercentage, now, planId]
    );
    
    // Update progress scores
    await execute(
      `UPDATE progress_scores 
       SET total_tasks_completed = ?,
           last_updated = ?
       WHERE plan_id = ?`,
      [completedDays, now, planId]
    );
    
    // Update streak
    await updateStreak(userId, completedDays > 0);
    
    return { success: true, totalDays, completedDays, missedDays, completionPercentage };
  } catch (error) {
    console.error('Recalculate progress error:', error);
    throw new Error(`Failed to recalculate progress: ${error.message}`);
  }
}

/**
 * Update user streak based on daily activity
 */
async function updateStreak(userId, hasActivityToday) {
  try {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    
    const progress = await query(
      `SELECT * FROM progress_scores WHERE user_id = ? ORDER BY last_updated DESC LIMIT 1`,
      [userId]
    );
    
    if (progress.rows.length === 0) {
      // First activity
      const progressId = generateId();
      await execute(
        `INSERT INTO progress_scores (id, user_id, current_streak_days, longest_streak_days, last_updated)
         VALUES (?, ?, 1, 1, ?)`,
        [progressId, userId, now.toISOString()]
      );
      return;
    }
    
    const currentProgress = progress.rows[0];
    const lastUpdated = new Date(currentProgress.last_updated);
    const lastUpdatedStr = lastUpdated.toISOString().split('T')[0];
    
    let newStreak = currentProgress.current_streak_days || 0;
    let newLongest = currentProgress.longest_streak_days || 0;
    
    // Check if last activity was yesterday
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    if (hasActivityToday) {
      if (lastUpdatedStr === yesterdayStr) {
        // Consecutive day - increment streak
        newStreak++;
      } else if (lastUpdatedStr !== today) {
        // Not consecutive - reset streak
        newStreak = 1;
      }
      
      // Update longest streak
      if (newStreak > newLongest) {
        newLongest = newStreak;
      }
    } else if (lastUpdatedStr !== today) {
      // No activity today and last activity wasn't today - check if streak broken
      if (lastUpdatedStr !== yesterdayStr) {
        newStreak = 0;
      }
    }
    
    await execute(
      `UPDATE progress_scores 
       SET current_streak_days = ?, longest_streak_days = ?, last_updated = ?
       WHERE id = ?`,
      [newStreak, newLongest, now.toISOString(), currentProgress.id]
    );
  } catch (error) {
    console.error('Update streak error:', error);
    throw new Error(`Failed to update streak: ${error.message}`);
  }
}

/**
 * Handle missed day - carry forward unfinished questions to next day
 */
export async function handleMissedDay(planId, userId, dayNumber) {
  try {
    const now = new Date().toISOString();
    
    // Get the missed day
    const dayResult = await query(
      `SELECT * FROM study_days WHERE plan_id = ? AND day_number = ? AND user_id = ?`,
      [planId, dayNumber, userId]
    );
    
    if (dayResult.rows.length === 0) {
      throw new Error('Day not found');
    }
    
    const day = dayResult.rows[0];
    
    // Check if day is already marked as missed
    if (day.status === 'missed') {
      return { success: true, message: 'Day already marked as missed' };
    }
    
    // Get incomplete questions for this day
    const incompleteQuestions = await query(
      `SELECT sq.* FROM study_questions sq
       INNER JOIN study_day_questions sdq ON sq.id = sdq.question_id
       INNER JOIN study_days sd ON sdq.day_id = sd.id
       WHERE sd.plan_id = ? AND sd.day_number = ? AND sd.status != 'completed'
       ORDER BY sdq.display_order`,
      [planId, dayNumber]
    );
    
    if (incompleteQuestions.rows.length === 0) {
      // No incomplete questions, just mark as completed
      await execute(
        `UPDATE study_days SET status = 'completed', completed_at = ?, updated_at = ? WHERE id = ?`,
        [now, now, day.id]
      );
      return { success: true, carriedForward: 0 };
    }
    
    // Mark day as missed
    await execute(
      `UPDATE study_days SET status = 'missed', updated_at = ? WHERE id = ?`,
      [now, day.id]
    );
    
    // Get the next day
    const nextDayResult = await query(
      `SELECT * FROM study_days WHERE plan_id = ? AND day_number = ?`,
      [planId, dayNumber + 1]
    );
    
    if (nextDayResult.rows.length === 0) {
      // No next day exists, create a new day for carry-forward questions
      const newDayId = generateId();
      await execute(
        `INSERT INTO study_days (id, plan_id, day_number, status, total_questions, completed_questions, estimated_time_minutes, priority, created_at, updated_at)
         VALUES (?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)`,
        [
          newDayId,
          planId,
          dayNumber + 1,
          incompleteQuestions.rows.length,
          0,
          incompleteQuestions.rows.length * 10,
          'high',
          now,
          now
        ]
      );
      
      // Assign carry-forward questions to new day
      for (let i = 0; i < incompleteQuestions.rows.length; i++) {
        await execute(
          `INSERT INTO study_day_questions (id, day_id, question_id, display_order, created_at)
           VALUES (?, ?, ?, ?, ?)`,
          [generateId(), newDayId, incompleteQuestions.rows[i].id, i + 1, now]
        );
      }
      
      return { success: true, carriedForward: incompleteQuestions.rows.length, newDayCreated: true };
    }
    
    // Next day exists - add carry-forward questions to it
    const nextDay = nextDayResult.rows[0];
    const currentQuestionCount = await query(
      `SELECT COUNT(*) as count FROM study_day_questions WHERE day_id = ?`,
      [nextDay.id]
    );
    
    const currentCount = currentQuestionCount.rows[0].count;
    
    // Add carry-forward questions to next day
    for (let i = 0; i < incompleteQuestions.rows.length; i++) {
      await execute(
        `INSERT INTO study_day_questions (id, day_id, question_id, display_order, created_at)
         VALUES (?, ?, ?, ?, ?)`,
        [generateId(), nextDay.id, incompleteQuestions.rows[i].id, currentCount + i + 1, now]
      );
    }
    
    // Update next day's total questions and estimated time
    await execute(
      `UPDATE study_days 
       SET total_questions = total_questions + ?, 
           estimated_time_minutes = estimated_time_minutes + ?,
           priority = 'high',
           updated_at = ?
       WHERE id = ?`,
      [incompleteQuestions.rows.length, incompleteQuestions.rows.length * 10, now, nextDay.id]
    );
    
    return { success: true, carriedForward: incompleteQuestions.rows.length, newDayCreated: false };
  } catch (error) {
    console.error('Handle missed day error:', error);
    throw new Error(`Failed to handle missed day: ${error.message}`);
  }
}

/**
 * Update task status with individual voice scores
 */
export async function updateTaskStatus(taskId, userId, status, voiceScores, sessionData) {
  try {
    const validStatuses = ['pending', 'in_progress', 'completed', 'missed'];
    if (!validStatuses.includes(status)) {
      throw new Error('Invalid task status');
    }

    const now = new Date().toISOString();
    
    await execute(
      `UPDATE study_tasks 
       SET status = ?, 
           voice_knowledge_score = ?, 
           voice_speaking_score = ?, 
           voice_accuracy_score = ?, 
           voice_confidence_score = ?, 
           voice_final_score = ?, 
           last_session_id = ?, 
           updated_at = ?
       WHERE id = ? AND user_id = ?`,
      [
        status,
        voiceScores?.knowledge || null,
        voiceScores?.speaking || null,
        voiceScores?.accuracy || null,
        voiceScores?.confidence || null,
        voiceScores?.final || null,
        sessionData?.sessionId || null,
        now,
        taskId,
        userId
      ]
    );

    // If completed, update plan progress and progress scores
    if (status === 'completed') {
      await execute(
        `UPDATE study_plans 
         SET completed_tasks = completed_tasks + 1, updated_at = ?
         WHERE id = (SELECT plan_id FROM study_tasks WHERE id = ?) AND user_id = ?`,
        [now, taskId, userId]
      );

      // Update progress scores with individual scores
      await execute(
        `UPDATE progress_scores 
         SET completed_tasks = completed_tasks + 1, 
             average_voice_knowledge_score = ((average_voice_knowledge_score * total_tasks_completed) + ?) / (total_tasks_completed + 1),
             average_voice_speaking_score = ((average_voice_speaking_score * total_tasks_completed) + ?) / (total_tasks_completed + 1),
             average_voice_accuracy_score = ((average_voice_accuracy_score * total_tasks_completed) + ?) / (total_tasks_completed + 1),
             average_voice_confidence_score = ((average_voice_confidence_score * total_tasks_completed) + ?) / (total_tasks_completed + 1),
             average_voice_final_score = ((average_voice_final_score * total_tasks_completed) + ?) / (total_tasks_completed + 1),
             total_tasks_completed = total_tasks_completed + 1,
             last_updated = ?
         WHERE user_id = ? AND plan_id = (SELECT plan_id FROM study_tasks WHERE id = ?)`,
        [
          voiceScores?.knowledge || 0,
          voiceScores?.speaking || 0,
          voiceScores?.accuracy || 0,
          voiceScores?.confidence || 0,
          voiceScores?.final || 0,
          now,
          userId,
          taskId
        ]
      );
    }

    // Record task attempt with individual scores
    if (sessionData) {
      const attemptId = generateId();
      await execute(
        `INSERT INTO task_attempts (id, task_id, user_id, session_id, attempt_number, started_at, completed_at, duration_seconds, voice_knowledge_score, voice_speaking_score, voice_accuracy_score, voice_confidence_score, voice_final_score, mic_active_ms, participation_score, understanding_score, completion_quality_score, total_score, passed_threshold, feedback, created_at)
         VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          attemptId,
          taskId,
          userId,
          sessionData.sessionId,
          sessionData.startedAt || now,
          sessionData.completedAt || now,
          sessionData.durationSeconds || 0,
          voiceScores?.knowledge || 0,
          voiceScores?.speaking || 0,
          voiceScores?.accuracy || 0,
          voiceScores?.confidence || 0,
          voiceScores?.final || 0,
          sessionData.micActiveMs || 0,
          sessionData.participationScore || 0,
          sessionData.understandingScore || 0,
          sessionData.completionQualityScore || 0,
          sessionData.totalScore || 0,
          status === 'completed' ? 1 : 0,
          sessionData.feedback || '',
          now
        ]
      );
    }

    return { success: true, status, voiceScores };
  } catch (error) {
    console.error('Update task status error:', error);
    throw new Error('Failed to update task status');
  }
}

/**
 * Get user progress summary
 */
export async function getUserProgress(userId) {
  try {
    const result = await query(
      `SELECT * FROM progress_scores WHERE user_id = ? ORDER BY last_updated DESC LIMIT 1`,
      [userId]
    );
    
    if (result.rows.length === 0) {
      return {
        totalStudyTimeSeconds: 0,
        completedTasks: 0,
        voiceScores: {
          knowledge: 0,
          speaking: 0,
          accuracy: 0,
          confidence: 0,
          final: 0
        },
        currentStreakDays: 0,
        longestStreakDays: 0,
        totalPlansCompleted: 0,
        totalTasksCompleted: 0
      };
    }
    
    const progress = result.rows[0];
    return {
      totalStudyTimeSeconds: progress.total_study_time_seconds || 0,
      completedTasks: progress.completed_tasks || 0,
      voiceScores: {
        knowledge: progress.average_voice_knowledge_score || 0,
        speaking: progress.average_voice_speaking_score || 0,
        accuracy: progress.average_voice_accuracy_score || 0,
        confidence: progress.average_voice_confidence_score || 0,
        final: progress.average_voice_final_score || 0
      },
      currentStreakDays: progress.current_streak_days || 0,
      longestStreakDays: progress.longest_streak_days || 0,
      totalPlansCompleted: progress.total_plans_completed || 0,
      totalTasksCompleted: progress.total_tasks_completed || 0,
      strongSubjects: progress.strong_subjects ? JSON.parse(progress.strong_subjects) : [],
      weakSubjects: progress.weak_subjects ? JSON.parse(progress.weak_subjects) : []
    };
  } catch (error) {
    console.error('Get user progress error:', error);
    throw new Error('Failed to retrieve user progress');
  }
}

/**
 * Delete study plan
 */
export async function deleteStudyPlan(planId, userId) {
  try {
    await execute(
      `UPDATE study_plans SET status = 'deleted', updated_at = ? WHERE id = ? AND user_id = ?`,
      [new Date().toISOString(), planId, userId]
    );
    
    return { success: true };
  } catch (error) {
    console.error('Delete study plan error:', error);
    throw new Error('Failed to delete study plan');
  }
}

/**
 * Create question-based study plan (V3)
 * Uses normalized schema: study_days, study_questions, study_day_questions
 */
export async function createQuestionBasedPlan(userId, title, description, questions) {
  try {
    // Check if user already has an active plan
    const existingPlan = await getActiveStudyPlan(userId);
    if (existingPlan) {
      return {
        success: true,
        planId: existingPlan.id,
        title: existingPlan.title,
        totalQuestions: existingPlan.total_topics,
        durationDays: existingPlan.duration_days,
        existing: true,
        message: 'Loaded existing study plan'
      };
    }

    // Validate questions
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error('Questions array is required and must have at least one question');
    }

    if (questions.length > config.MAX_QUESTIONS) {
      throw new Error(`Number of questions (${questions.length}) exceeds maximum limit of ${config.MAX_QUESTIONS}`);
    }

    // Validate question numbering and duplicates
    const validation = validateQuestions(questions);
    if (!validation.valid) {
      throw new Error(`Question validation failed: ${validation.reason}`);
    }

    const sanitizedQuestions = questions.map(q => ({
      text: sanitizeInput(typeof q === 'string' ? q : q.text || ''),
      difficulty: q.difficulty || 'medium'
    }));

    const sanitizedTitle = sanitizeInput(title || 'Question Study Plan');
    const sanitizedDescription = sanitizeInput(description || '');

    // Ensure user exists
    await ensureUserExists(userId);

    // Calculate duration with smart scheduling rules
    const totalDays = calculateSmartScheduleDays(sanitizedQuestions.length);
    const now = new Date().toISOString();

    // Create study plan record with plan_type = 'question'
    const planId = generateId();
    await execute(
      `INSERT INTO study_plans (id, user_id, title, description, plan_type, duration_days, total_topics, total_tasks, completed_tasks, status, generation_metadata, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'question', ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        planId,
        userId,
        sanitizedTitle,
        sanitizedDescription,
        totalDays,
        sanitizedQuestions.length,
        sanitizedQuestions.length,
        0,
        'active',
        JSON.stringify({
          generatedAt: now,
          model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
          questionCount: sanitizedQuestions.length,
          questionsPerDay: config.QUESTIONS_PER_DAY,
          durationDays: totalDays
        }),
        now,
        now
      ]
    );

    // Batch insert questions
    const questionIds = await batchInsertQuestions(planId, sanitizedQuestions, now);

    // Validate all questions were inserted
    if (questionIds.length !== sanitizedQuestions.length) {
      throw new Error(`Question insertion failed: expected ${sanitizedQuestions.length}, got ${questionIds.length}`);
    }

    // Create study days and assign questions with validation
    const dayAssignmentResult = await createStudyDaysWithValidation(planId, questionIds, totalDays, now);
    
    if (!dayAssignmentResult.valid) {
      throw new Error(`Day assignment validation failed: ${dayAssignmentResult.reason}`);
    }

    // Create progress score record
    const progressId = generateId();
    await execute(
      `INSERT INTO progress_scores (id, user_id, plan_id, total_study_time_seconds, completed_tasks, average_voice_knowledge_score, average_voice_speaking_score, average_voice_accuracy_score, average_voice_confidence_score, average_voice_final_score, current_streak_days, longest_streak_days, total_plans_completed, total_tasks_completed, last_updated)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [progressId, userId, planId, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, now]
    );

    return {
      success: true,
      planId,
      title: sanitizedTitle,
      totalQuestions: sanitizedQuestions.length,
      durationDays: totalDays,
      questionsPerDay: config.QUESTIONS_PER_DAY,
      type: 'question',
      existing: false
    };
  } catch (error) {
    console.error('Question-based plan creation error:', error);
    throw new Error(`Failed to create question-based study plan: ${error.message}`);
  }
}

/**
 * Calculate smart schedule days based on question count
 * Rules:
 * - Max 3 questions per day
 * - Min 2 questions per day (if enough questions exist)
 * - Allow 1 question only if that's all that remains
 * - Never create single-question days otherwise
 * - Chronological order, no random distribution
 */
function calculateSmartScheduleDays(questionCount) {
  const maxPerDay = config.QUESTIONS_PER_DAY; // 3
  const minPerDay = 2;
  
  if (questionCount <= maxPerDay) {
    // Small number of questions - 1 day
    return 1;
  }
  
  // Calculate days ensuring min 2 per day except possibly last day
  const daysWithMin = Math.floor(questionCount / minPerDay);
  const remainingQuestions = questionCount % minPerDay;
  
  if (remainingQuestions === 0) {
    // Perfectly divisible by min
    // Now optimize to use max where possible
    const daysWithMax = Math.floor(questionCount / maxPerDay);
    const remainingAfterMax = questionCount % maxPerDay;
    
    if (remainingAfterMax === 0) {
      return daysWithMax;
    }
    
    // If remainder is 1, we need to adjust
    if (remainingAfterMax === 1) {
      // Take one question from a max day to make it 2, and add the 1 to make another day 2
      return daysWithMax; // Same number of days, just redistribute
    }
    
    // Remainder is 2, add as a new day
    return daysWithMax + 1;
  }
  
  // If remainder is 1, we need to adjust to avoid single-question day
  if (remainingQuestions === 1) {
    // Take one question from a min day to make it 1, then combine with the remainder
    // This creates one day with 2 questions instead of a day with 1
    return daysWithMin;
  }
  
  // Remainder is 2 or more, add as a new day
  return daysWithMin + 1;
}

/**
 * Calculate estimated time for a day based on question count
 * Base: 10 minutes per question, adjusted for difficulty
 */
function calculateDayEstimatedTime(questionIds) {
  const baseTimePerQuestion = 10; // minutes
  const questionCount = questionIds.length;
  return Math.max(15, questionCount * baseTimePerQuestion); // Minimum 15 minutes
}

/**
 * Calculate priority for a day based on day number and question count
 * Earlier days and days with more questions get higher priority
 */
function calculateDayPriority(dayNumber, questionCount) {
  // First 3 days are high priority
  if (dayNumber <= 3) return 'high';
  
  // Days with max questions are normal priority
  if (questionCount >= config.QUESTIONS_PER_DAY) return 'normal';
  
  // Later days with fewer questions are low priority
  return 'low';
}

/**
 * Get questions per day for each day in smart schedule
 * Returns array of question counts per day
 */
function getQuestionsPerDayDistribution(totalQuestions) {
  if (totalQuestions < 2) {
    throw new Error('A question-based plan requires at least 2 questions.');
  }
  const distribution = [];
  let remaining = totalQuestions;
  while (remaining > 0) {
    if (remaining === 4) {
      distribution.push(2, 2);
      break;
    }
    if (remaining <= config.QUESTIONS_PER_DAY) {
      distribution.push(remaining);
      break;
    }
    distribution.push(config.QUESTIONS_PER_DAY);
    remaining -= config.QUESTIONS_PER_DAY;
  }
  return distribution;
}

/**
 * Validate questions before plan creation
 * Handles both string format and object format with metadata
 */
function validateQuestions(questions) {
  // Check for empty questions
  for (let i = 0; i < questions.length; i++) {
    const q = typeof questions[i] === 'string' ? questions[i] : questions[i].question || questions[i].text;
    if (!q || q.trim().length < 5) {
      return {
        valid: false,
        reason: `Question ${i + 1} is empty or too short`
      };
    }
  }
  
  // Check for duplicates (case-insensitive)
  const seen = new Set();
  for (let i = 0; i < questions.length; i++) {
    const q = typeof questions[i] === 'string' ? questions[i] : questions[i].question || questions[i].text;
    const normalized = q.toLowerCase().trim();
    if (seen.has(normalized)) {
      return {
        valid: false,
        reason: `Duplicate question found: "${q.substring(0, 50)}..."`
      };
    }
    seen.add(normalized);
  }
  
  return { valid: true };
}

/**
 * Batch insert questions for performance with metadata support
 * Handles both string format and object format with full metadata
 */
async function batchInsertQuestions(planId, questions, now) {
  const questionIds = [];
  
  for (let i = 0; i < questions.length; i++) {
    const questionId = generateId();
    const q = questions[i];
    
    // Handle both string format and object format
    const questionText = typeof q === 'string' ? q : q.question || q.text || '';
    const difficulty = typeof q === 'string' ? 'medium' : q.difficulty || 'medium';
    const subject = typeof q === 'string' ? 'General' : q.subject || 'General';
    const chapter = typeof q === 'string' ? '' : q.chapter || '';
    const topic = typeof q === 'string' ? '' : q.topic || '';
    const estimatedTime = typeof q === 'string' ? 10 : q.estimatedTime || 10;
    const questionType = typeof q === 'string' ? 'short_answer' : q.questionType || 'short_answer';
    const learningObjective = typeof q === 'string' ? '' : q.learningObjective || '';
    
    await execute(
      `INSERT INTO study_questions (id, plan_id, question_number, question_text, difficulty, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        questionId,
        planId,
        i + 1,
        questionText,
        difficulty,
        now
      ]
    );
    
    // Store metadata in a separate JSON field if needed (extend schema later)
    // For now, we'll store it in the question_text as a comment or use existing fields
    
    questionIds.push(questionId);
  }
  
  return questionIds;
}

/**
 * Create study days with assignment validation using smart distribution
 */
async function createStudyDaysWithValidation(planId, questionIds, totalDays, now) {
  const assignedQuestions = new Set();
  const distribution = getQuestionsPerDayDistribution(questionIds.length);
  
  let questionIndex = 0;
  
  for (let day = 1; day <= distribution.length; day++) {
    const dayId = generateId();
    const questionsForThisDay = distribution[day - 1];
    const dayQuestionIds = questionIds.slice(questionIndex, questionIndex + questionsForThisDay);
    
    if (dayQuestionIds.length === 0) {
      return {
        valid: false,
        reason: `Day ${day} has no questions assigned`
      };
    }

    // Calculate estimated time and priority for this day
    const estimatedTime = calculateDayEstimatedTime(dayQuestionIds);
    const priority = calculateDayPriority(day, dayQuestionIds.length);

    await execute(
      `INSERT INTO study_days (id, plan_id, day_number, status, total_questions, completed_questions, estimated_time_minutes, priority, created_at, updated_at)
       VALUES (?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)`,
      [
        dayId,
        planId,
        day,
        dayQuestionIds.length,
        0,
        estimatedTime,
        priority,
        now,
        now
      ]
    );

    // Assign questions to this day in chronological order
    for (let i = 0; i < dayQuestionIds.length; i++) {
      const qId = dayQuestionIds[i];
      
      // Check for duplicate assignment
      if (assignedQuestions.has(qId)) {
        return {
          valid: false,
          reason: `Question ${qId} is assigned to multiple days`
        };
      }
      assignedQuestions.add(qId);
      
      await execute(
        `INSERT INTO study_day_questions (id, day_id, question_id, display_order, created_at)
         VALUES (?, ?, ?, ?, ?)`,
        [
          generateId(),
          dayId,
          qId,
          i + 1,
          now
        ]
      );
    }
    
    questionIndex += questionsForThisDay;
  }
  
  // Validate all questions were assigned
  if (assignedQuestions.size !== questionIds.length) {
    return {
      valid: false,
      reason: `Question assignment incomplete: ${assignedQuestions.size}/${questionIds.length} assigned`
    };
  }
  
  return { valid: true };
}

/**
 * Get question-based study plan details (optimized for performance)
 */
async function getQuestionBasedPlanDetails(planId, userId) {
  try {
    // Get study days with their questions in a single query to avoid N+1 problem
    const daysResult = await query(
      `SELECT 
        sd.id,
        sd.day_number,
        sd.status,
        sd.total_questions,
        sd.completed_questions,
        sq.id as question_id,
        sq.question_number,
        sq.question_text,
        sq.difficulty,
        sq.status as question_status,
        sq.attempt_count,
        sq.correct_count,
        sq.wrong_count,
        sq.time_spent_seconds,
        sdq.display_order,
        sdq.status as day_question_status
       FROM study_days sd
       LEFT JOIN study_day_questions sdq ON sd.id = sdq.day_id
       LEFT JOIN study_questions sq ON sdq.question_id = sq.id
       WHERE sd.plan_id = ?
       ORDER BY sd.day_number, sdq.display_order`,
      [planId]
    );

    // Group results by day
    const daysMap = new Map();
    
    for (const row of daysResult.rows) {
      const dayId = row.id;
      
      if (!daysMap.has(dayId)) {
        daysMap.set(dayId, {
          id: dayId,
          dayNumber: row.day_number,
          status: row.status,
          totalQuestions: row.total_questions,
          completedQuestions: row.completed_questions,
          questions: []
        });
      }
      
      // Add question if it exists (LEFT JOIN may return null for empty days)
      if (row.question_id) {
        daysMap.get(dayId).questions.push({
          id: row.question_id,
          questionNumber: row.question_number,
          questionText: row.question_text,
          difficulty: row.difficulty,
          status: row.question_status,
          attemptCount: row.attempt_count,
          correctCount: row.correct_count,
          wrongCount: row.wrong_count,
          timeSpentSeconds: row.time_spent_seconds,
          displayOrder: row.display_order
        });
      }
    }

    // Convert map to array and sort by day number
    return Array.from(daysMap.values()).sort((a, b) => a.dayNumber - b.dayNumber);
  } catch (error) {
    console.error('Get question-based plan details error:', error);
    throw new Error('Failed to retrieve question-based plan details');
  }
}

/**
 * Update day status for question-based plans
 */
export async function updateDayStatus(dayId, userId, status, sessionData = {}) {
  try {
    const now = new Date().toISOString();
    
    // Get plan_id for this day to check if this is the last day
    const dayResult = await query(
      `SELECT plan_id, day_number, total_questions FROM study_days WHERE id = ?`,
      [dayId]
    );
    
    if (dayResult.rows.length === 0) {
      throw new Error('Day not found');
    }
    
    const planId = dayResult.rows[0].plan_id;
    
    // Update day status
    await execute(
      `UPDATE study_days 
       SET status = ?, updated_at = ? 
       WHERE id = ?`,
      [status, now, dayId]
    );
    
    // Update completion timestamp if completed
    if (status === 'completed') {
      await execute(
        `UPDATE study_days 
         SET completed_at = ? 
         WHERE id = ?`,
        [now, dayId]
      );
      
      // Check if this was the last day - if so, mark plan as completed
      const totalDaysResult = await query(
        `SELECT COUNT(*) as total FROM study_days WHERE plan_id = ?`,
        [planId]
      );
      
      const completedDaysResult = await query(
        `SELECT COUNT(*) as completed FROM study_days WHERE plan_id = ? AND status = 'completed'`,
        [planId]
      );
      
      const totalDays = totalDaysResult.rows[0].total;
      const completedDays = completedDaysResult.rows[0].completed;
      
      if (completedDays >= totalDays) {
        await execute(
          `UPDATE study_plans 
           SET status = 'completed', updated_at = ? 
           WHERE id = ?`,
          [now, planId]
        );
      }
    }
    
    // Update question progress if provided
    if (sessionData.questionProgress) {
      for (const qp of sessionData.questionProgress) {
        await execute(
          `UPDATE study_day_questions 
           SET status = ?, time_spent_seconds = time_spent_seconds + ?
           WHERE day_id = ? AND question_id = ?`,
          [qp.status, qp.timeSpent || 0, dayId, qp.questionId]
        );

        // Also update study_questions table for analytics and store answers
        if (qp.status === 'completed') {
          await execute(
            `UPDATE study_questions 
             SET status = 'completed', 
                 attempt_count = attempt_count + 1,
                 correct_count = correct_count + ?,
                 wrong_count = wrong_count + ?,
                 time_spent_seconds = time_spent_seconds + ?,
                 last_attempt_at = ?,
                 last_answer = ?
             WHERE id = ?`,
            [qp.correct ? 1 : 0, qp.correct ? 0 : 1, qp.timeSpent || 0, now, qp.answer || '', qp.questionId]
          );
        }
      }
    }

    return { success: true, status };
  } catch (error) {
    console.error('Update day status error:', error);
    throw new Error('Failed to update day status');
  }
}

/**
 * Get day progress for resume functionality
 */
export async function getDayProgress(dayId, userId) {
  try {
    const dayResult = await query(
      `SELECT sd.* FROM study_days sd WHERE sd.id = ?`,
      [dayId]
    );
    
    if (dayResult.rows.length === 0) {
      throw new Error('Day not found');
    }
    
    const day = dayResult.rows[0];
    
    // Get questions with their progress
    const questionsResult = await query(
      `SELECT 
        sq.id,
        sq.question_number,
        sq.question_text,
        sq.difficulty,
        sq.status,
        sq.attempt_count,
        sq.correct_count,
        sq.wrong_count,
        sq.time_spent_seconds,
        sq.last_answer,
        sdq.display_order,
        sdq.status as day_question_status
       FROM study_day_questions sdq
       JOIN study_questions sq ON sdq.question_id = sq.id
       WHERE sdq.day_id = ?
       ORDER BY sdq.display_order`,
      [dayId]
    );
    
    return {
      day: {
        id: day.id,
        dayNumber: day.day_number,
        status: day.status,
        totalQuestions: day.total_questions,
        completedQuestions: day.completed_questions,
        totalTimeSpent: day.total_questions > 0 
          ? questionsResult.rows.reduce((sum, q) => sum + (q.time_spent_seconds || 0), 0)
          : 0
      },
      questions: questionsResult.rows.map(q => ({
        id: q.id,
        questionNumber: q.question_number,
        questionText: q.question_text,
        difficulty: q.difficulty,
        status: q.status,
        attemptCount: q.attempt_count,
        correctCount: q.correct_count,
        wrongCount: q.wrong_count,
        timeSpentSeconds: q.time_spent_seconds,
        lastAnswer: q.last_answer,
        displayOrder: q.display_order
      }))
    };
  } catch (error) {
    console.error('Get day progress error:', error);
    throw new Error('Failed to retrieve day progress');
  }
}

/**
 * Modified createStudyPlan to handle both topic and question-based plans
 */
export async function createStudyPlanV3(userId, title, description, inputData, planType = 'topic') {
  // Auto-detect plan type if not specified
  if (!planType) {
    if (inputData.questions && inputData.questions.length > 0) {
      planType = 'question';
    } else if (inputData.topics && inputData.topics.length > 0) {
      planType = 'topic';
    }
  }

  if (planType === 'question') {
    return await createQuestionBasedPlan(userId, title, description, inputData.questions);
  } else {
    // Original topic-based logic
    return await createStudyPlan(userId, title, description, inputData.topics);
  }
}

/**
 * Modified getStudyPlanById to handle both plan types
 */
export async function getStudyPlanByIdV2(planId, userId) {
  try {
    const planResult = await query(
      `SELECT * FROM study_plans WHERE id = ? AND user_id = ?`,
      [planId, userId]
    );
    
    if (planResult.rows.length === 0) {
      throw new Error('Study plan not found');
    }
    
    const plan = planResult.rows[0];
    const planType = plan.plan_type || 'topic'; // Default to topic for backward compatibility
    
    if (planType === 'question') {
      // Use question-based logic
      const days = await getQuestionBasedPlanDetails(planId, userId);
      
      return {
        ...plan,
        generation_metadata: plan.generation_metadata ? JSON.parse(plan.generation_metadata) : null,
        type: 'question',
        days
      };
    } else {
      // Use existing topic-based logic
      return await getStudyPlanById(planId, userId);
    }
  } catch (error) {
    console.error('Get study plan error:', error);
    throw new Error('Failed to retrieve study plan');
  }
}
