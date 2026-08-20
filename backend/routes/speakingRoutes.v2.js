import express from 'express';
import {
  getProfile,
  getLevelRecommendation,
  startSession,
  goToNextPage,
  goToPreviousPage,
  completePageWithAudio,
  uploadAndAnalyze,
  endSession,
  getHistory,
  getSessionDetails,
  getProgress,
  getPronunciationErrorsEndpoint
} from '../controllers/speakingController.v2.js';
import { authenticateHybrid } from '../middleware/firebaseAuth.js';
import {
  generalRateLimiter,
  aiRateLimiter,
  uploadRateLimiter,
  speakingPracticeRateLimiter
} from '../middleware/rateLimiter.js';
import {
  audioUpload,
  handleAudioUploadError,
  validateAudioFile
} from '../middleware/audioUpload.js';
import { csrfProtection } from '../middleware/csrf.js';

const router = express.Router();

// Get user's speaking profile
router.get('/profile', authenticateHybrid, generalRateLimiter, getProfile);

// Get user's level recommendation
router.get('/level-recommendation', authenticateHybrid, generalRateLimiter, getLevelRecommendation);

// Start a new speaking practice session
router.post('/session/start', authenticateHybrid, csrfProtection, speakingPracticeRateLimiter, startSession);

// Navigate to next page
router.post('/session/:sessionId/next-page', authenticateHybrid, csrfProtection, speakingPracticeRateLimiter, goToNextPage);

// Navigate to previous page
router.post('/session/:sessionId/previous-page', authenticateHybrid, csrfProtection, speakingPracticeRateLimiter, goToPreviousPage);

// Complete a page with audio upload
router.post(
  '/session/:sessionId/page/complete',
  authenticateHybrid,
  csrfProtection,
  uploadRateLimiter,
  audioUpload.single('audio'),
  handleAudioUploadError,
  validateAudioFile,
  completePageWithAudio
);

// Upload and analyze audio for session
router.post(
  '/session/:sessionId/analyze',
  authenticateHybrid,
  csrfProtection,
  uploadRateLimiter,
  audioUpload.single('audio'),
  handleAudioUploadError,
  validateAudioFile,
  uploadAndAnalyze
);

// End session and update profile
router.post('/session/:sessionId/end', authenticateHybrid, csrfProtection, speakingPracticeRateLimiter, endSession);

// Get session history
router.get('/history', authenticateHybrid, generalRateLimiter, getHistory);

// Get session details with results
router.get('/session/:sessionId/details', authenticateHybrid, generalRateLimiter, getSessionDetails);

// Get user progress
router.get('/progress', authenticateHybrid, generalRateLimiter, getProgress);

// Get pronunciation errors
router.get('/pronunciation-errors', authenticateHybrid, generalRateLimiter, getPronunciationErrorsEndpoint);

export default router;
