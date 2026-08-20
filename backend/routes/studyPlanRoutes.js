import express from 'express';
import multer from 'multer';
import {
  createPlan,
  getPlans,
  getPlan,
  getTasks,
  updateTask,
  getProgress,
  deletePlan,
  processDocument,
  updateDay,
  getDay,
  getDailyMotivation,
  getStudyTip,
  refreshDailyStatus
} from '../controllers/studyPlanController.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    const allowedExtensions = ['.pdf', '.docx', '.txt'];
    
    if (allowedTypes.includes(file.mimetype) || allowedExtensions.some(ext => file.originalname.toLowerCase().endsWith(ext))) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOCX, and TXT files are allowed.'));
    }
  }
});

/**
 * POST /api/study-plans/process-document
 * Process uploaded document and extract topics
 */
router.post('/process-document', upload.single('file'), processDocument);

/**
 * POST /api/study-plans
 * Create a new study plan
 */
router.post('/', createPlan);

/**
 * GET /api/study-plans
 * Get all study plans for the user
 */
router.get('/', getPlans);

/**
 * GET /api/study-plans/progress/summary
 * Get user progress summary (must be before /:planId)
 */
router.get('/progress/summary', getProgress);

/**
 * GET /api/study-plans/tasks/date
 * Get tasks for a specific date (must be before /:planId)
 */
router.get('/tasks/date', getTasks);

/**
 * PATCH /api/study-plans/tasks/:taskId
 * Update task status after voice tutor session
 */
router.patch('/tasks/:taskId', updateTask);

/**
 * GET /api/study-plans/:planId
 * Get a specific study plan with tasks
 */
router.get('/:planId', getPlan);

/**
 * DELETE /api/study-plans/:planId
 * Delete a study plan
 */
router.delete('/:planId', deletePlan);

/**
 * PATCH /api/study-plans/days/:dayId/status
 * Update day status (for question-based plans)
 */
router.patch('/days/:dayId/status', updateDay);

/**
 * GET /api/study-plans/days/:dayId/progress
 * Get day progress for resume functionality
 */
router.get('/days/:dayId/progress', getDay);

/**
 * GET /api/study-plans/motivation/daily
 * Get daily AI motivation message
 */
router.get('/motivation/daily', getDailyMotivation);

/**
 * GET /api/study-plans/motivation/tip
 * Get AI study tip
 */
router.get('/motivation/tip', getStudyTip);

/**
 * POST /api/study-plans/refresh
 * Trigger daily status refresh (24-hour refresh engine)
 */
router.post('/refresh', refreshDailyStatus);

export default router;
