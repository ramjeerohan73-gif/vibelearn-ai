import express from 'express';
import { submitFeedback } from '../controllers/feedbackController.js';

const router = express.Router();

/**
 * @route   POST /api/feedback
 * @desc    Submit feedback
 * @access  Public
 */
router.post('/', submitFeedback);

export default router;
