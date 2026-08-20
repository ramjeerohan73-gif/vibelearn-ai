import {
  createStudyPlanV3,
  getUserStudyPlans,
  getStudyPlanById,
  getTasksByDate,
  updateTaskStatus,
  getUserProgress,
  deleteStudyPlan,
  updateDayStatus,
  getDayProgress,
  refreshDailyStatus as refreshDailyStatusService
} from '../services/studyPlanService.js';
import { processDocument as processDocumentService } from '../services/documentProcessor.js';
import { generateDailyMotivation, generateStudyTip } from '../services/motivationService.js';

function resolveStudentId(req) {
  return (
    req.user?.id ||
    req.body?.studentId ||
    req.query?.studentId ||
    req.headers['x-student-id'] ||
    'guest-student'
  );
}

/**
 * Process uploaded document and extract topics
 */
export async function processDocument(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const result = await processDocumentService(req.file);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Process document error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process document'
    });
  }
}

/**
 * Create a new study plan (V3 - supports both topic-based and question-based plans)
 */
export async function createPlan(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const { title, description, topics, questions, planType } = req.body;

    // Validate that either topics or questions are provided
    if ((!topics || !Array.isArray(topics) || topics.length === 0) && 
        (!questions || !Array.isArray(questions) || questions.length === 0)) {
      return res.status(400).json({
        success: false,
        error: 'Either topics or questions array is required and must have at least one item'
      });
    }

    // Prepare input data based on what's provided
    const inputData = {};
    if (questions && questions.length > 0) {
      inputData.questions = questions;
    } else if (topics && topics.length > 0) {
      inputData.topics = topics;
    }

    const result = await createStudyPlanV3(
      studentId,
      title,
      description,
      inputData,
      planType
    );

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Create study plan error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create study plan'
    });
  }
}

/**
 * Get all study plans for a user
 */
export async function getPlans(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const plans = await getUserStudyPlans(studentId);
    res.json({ success: true, data: plans });
  } catch (error) {
    console.error('Get study plans error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve study plans'
    });
  }
}

/**
 * Get a specific study plan with tasks
 */
export async function getPlan(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const { planId } = req.params;

    if (!planId) {
      return res.status(400).json({
        success: false,
        error: 'Plan ID is required'
      });
    }

    const plan = await getStudyPlanById(planId, studentId);
    res.json({ success: true, data: plan });
  } catch (error) {
    console.error('Get study plan error:', error);
    if (error.message === 'Study plan not found') {
      res.status(404).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve study plan'
      });
    }
  }
}

/**
 * Get tasks for a specific date
 */
export async function getTasks(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const { date } = req.query;

    if (!date) {
      // Default to today
      const today = new Date().toISOString().split('T')[0];
      const tasks = await getTasksByDate(studentId, today);
      return res.json({ success: true, data: tasks, date: today });
    }

    const tasks = await getTasksByDate(studentId, date);
    res.json({ success: true, data: tasks, date });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve tasks'
    });
  }
}

/**
 * Update task status after voice tutor session (V2 - individual voice scores)
 */
export async function updateTask(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const { taskId } = req.params;
    const { status, voiceScores, sessionData } = req.body;

    if (!taskId) {
      return res.status(400).json({
        success: false,
        error: 'Task ID is required'
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status is required'
      });
    }

    const result = await updateTaskStatus(
      taskId,
      studentId,
      status,
      voiceScores,
      sessionData
    );

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update task status'
    });
  }
}

/**
 * Get user progress summary
 */
export async function getProgress(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const progress = await getUserProgress(studentId);
    res.json({ success: true, data: progress });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve progress'
    });
  }
}

/**
 * Delete a study plan
 */
export async function deletePlan(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const { planId } = req.params;

    if (!planId) {
      return res.status(400).json({
        success: false,
        error: 'Plan ID is required'
      });
    }

    const result = await deleteStudyPlan(planId, studentId);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Delete study plan error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete study plan'
    });
  }
}

/**
 * Update day status (for question-based plans)
 */
export async function updateDay(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const { dayId } = req.params;
    const { status, sessionData } = req.body;

    if (!dayId) {
      return res.status(400).json({
        success: false,
        error: 'Day ID is required'
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status is required'
      });
    }

    const result = await updateDayStatus(dayId, studentId, status, sessionData);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Update day error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update day status'
    });
  }
}

/**
 * Get day progress for resume functionality
 */
export async function getDay(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const { dayId } = req.params;

    if (!dayId) {
      return res.status(400).json({
        success: false,
        error: 'Day ID is required'
      });
    }

    const result = await getDayProgress(dayId, studentId);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Get day progress error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve day progress'
    });
  }
}

/**
 * Get daily AI motivation message
 */
export async function getDailyMotivation(req, res) {
  try {
    const studentId = resolveStudentId(req);
    
    // Get user progress data
    const progress = await getUserProgress(studentId);
    
    // Get user's active plan for additional context
    const plans = await getUserStudyPlans(studentId);
    const activePlan = plans.find(p => p.status === 'active');
    
    const userData = {
      userId: studentId,
      currentStreak: progress.currentStreakDays || 0,
      longestStreak: progress.longestStreakDays || 0,
      completionPercentage: activePlan ? (activePlan.completed_tasks / activePlan.total_tasks) * 100 : 0,
      completedTasks: progress.completedTasks || 0,
      totalTasks: activePlan ? activePlan.total_tasks : 0,
      weakSubjects: progress.weakSubjects || [],
      strongSubjects: progress.strongSubjects || []
    };
    
    const motivation = await generateDailyMotivation(userData);
    res.json({ success: true, data: motivation });
  } catch (error) {
    console.error('Get daily motivation error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate motivation'
    });
  }
}

/**
 * Get AI study tip
 */
export async function getStudyTip(req, res) {
  try {
    const studentId = resolveStudentId(req);
    
    // Get user progress data
    const progress = await getUserProgress(studentId);
    
    const userData = {
      weakSubjects: progress.weakSubjects || [],
      strongSubjects: progress.strongSubjects || []
    };
    
    const tip = await generateStudyTip(userData);
    res.json({ success: true, data: tip });
  } catch (error) {
    console.error('Get study tip error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate study tip'
    });
  }
}

/**
 * Trigger daily status refresh (24-hour refresh engine)
 */
export async function refreshDailyStatus(req, res) {
  try {
    const studentId = resolveStudentId(req);
    
    const result = await refreshDailyStatusService(studentId);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Refresh daily status error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to refresh daily status'
    });
  }
}
