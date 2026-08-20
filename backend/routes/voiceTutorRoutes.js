import express from 'express';
import {
  endSession,
  getNotebook,
  getSettings,
  processTurn,
  startSession,
  updateSettings
} from '../controllers/voiceTutorController.js';
import { audioUpload, handleAudioUploadError } from '../middleware/audioUpload.js';
import { generalRateLimiter, aiRateLimiter, uploadRateLimiter } from '../middleware/rateLimiter.js';
import { checkPremiumAndUsage, incrementUsage } from '../middleware/premiumCheck.js';

const router = express.Router();

router.get('/settings', generalRateLimiter, getSettings);
router.put('/settings', generalRateLimiter, updateSettings);
router.post('/session/start', aiRateLimiter, checkPremiumAndUsage, startSession);
router.post('/session/:sessionId/turn', aiRateLimiter, checkPremiumAndUsage, processTurn);
router.post(
  '/session/:sessionId/turn/audio',
  uploadRateLimiter,
  checkPremiumAndUsage,
  audioUpload.single('audio'),
  handleAudioUploadError,
  processTurn
);
router.post('/session/:sessionId/end', generalRateLimiter, endSession);
router.get('/notebook', generalRateLimiter, getNotebook);

export default router;
