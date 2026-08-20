import express from 'express';
import {
  generateReadingContent,
  createReadingSession
} from '../controllers/readingPracticeController.js';
import {
  generalRateLimiter,
  aiRateLimiter,
  contentGenerationRateLimiter
} from '../middleware/rateLimiter.js';
import { authenticate } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/csrf.js';

const router = express.Router();

// Generate AI reading content for Reading Practice
router.post('/content', authenticate, csrfProtection, contentGenerationRateLimiter, generateReadingContent);

// Create a new reading practice session
router.post('/sessions', authenticate, csrfProtection, generalRateLimiter, createReadingSession);

export default router;
