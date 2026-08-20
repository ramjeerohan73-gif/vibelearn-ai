import express from 'express';
import {
  getSubjects,
  generateContent,
  createSession,
  getSessions,
  updateSession,
  analyzeAudio,
  generateFeedback,
  getSessionDetails
} from '../controllers/speakingController.js';
import {
  getUserLearningHistory,
  updateLearningHistory,
  getRecommendedDifficulty
} from '../controllers/learningHistoryController.js';
import { authenticate } from '../middleware/auth.js';
import {
  generalRateLimiter,
  aiRateLimiter,
  uploadRateLimiter,
  contentGenerationRateLimiter,
  speakingPracticeRateLimiter
} from '../middleware/rateLimiter.js';
import {
  audioUpload,
  handleAudioUploadError,
  validateAudioFile
} from '../middleware/audioUpload.js';
import { csrfProtection } from '../middleware/csrf.js';

const router = express.Router();

// Get all available speaking subjects (languages with difficulty levels)
router.get('/subjects', authenticate, generalRateLimiter, getSubjects);

// Get user's learning history and current level
router.get('/learning-history', authenticate, generalRateLimiter, getUserLearningHistory);

// Get recommended difficulty based on user performance
router.get('/recommended-difficulty', authenticate, generalRateLimiter, getRecommendedDifficulty);

// Update user learning history after session
router.post('/learning-history', authenticate, csrfProtection, speakingPracticeRateLimiter, updateLearningHistory);

// Generate AI reading content
router.post('/content', authenticate, csrfProtection, contentGenerationRateLimiter, generateContent);

// Create a new practice session
router.post('/sessions', authenticate, csrfProtection, speakingPracticeRateLimiter, createSession);

// Get user's practice sessions
router.get('/sessions', authenticate, generalRateLimiter, getSessions);

// Get specific session details with results
router.get('/sessions/:sessionId', authenticate, generalRateLimiter, getSessionDetails);

// Update practice session
router.put('/sessions/:sessionId', authenticate, csrfProtection, speakingPracticeRateLimiter, updateSession);

// Upload and analyze audio
router.post(
  '/sessions/:sessionId/analyze',
  authenticate,
  csrfProtection,
  uploadRateLimiter,
  audioUpload.single('audio'),
  handleAudioUploadError,
  validateAudioFile,
  analyzeAudio
);

// Generate AI feedback for a session
router.post('/sessions/:sessionId/feedback', authenticate, csrfProtection, aiRateLimiter, generateFeedback);

export default router;
