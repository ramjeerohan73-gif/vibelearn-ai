import express from 'express';
import {
  uploadFile,
  getFileStatus,
  getAnalysis,
  generateNotes,
  getNotes,
  getNotesByFileId,
  regenerateNotesEndpoint,
  exportPDF,
  copyNotes,
  getExportHistoryEndpoint,
  getUserFiles,
  uploadMiddleware
} from '../controllers/noteGeneratorController.js';
import { authenticateToken } from '../middleware/auth.js';
import { uploadRateLimiter, generationRateLimiter, generalRateLimiter } from '../middleware/rateLimiter.js';
import { validateUpload, checkMaliciousPatterns } from '../middleware/fileValidation.js';

const router = express.Router();

/**
 * POST /api/note-generator/upload
 * Upload a file for note generation
 */
router.post(
  '/upload',
  authenticateToken,
  uploadRateLimiter,
  uploadMiddleware,
  validateUpload,
  checkMaliciousPatterns,
  uploadFile
);

/**
 * GET /api/note-generator/file/:fileId/status
 * Get file processing status
 */
router.get(
  '/file/:fileId/status',
  authenticateToken,
  generalRateLimiter,
  getFileStatus
);

/**
 * GET /api/note-generator/file/:fileId/analysis
 * Get analysis results for a file
 */
router.get(
  '/file/:fileId/analysis',
  authenticateToken,
  generalRateLimiter,
  getAnalysis
);

/**
 * POST /api/note-generator/file/:fileId/generate
 * Generate notes from a file
 */
router.post(
  '/file/:fileId/generate',
  authenticateToken,
  generationRateLimiter,
  generateNotes
);

/**
 * GET /api/note-generator/notes/:notesId
 * Get specific notes by ID
 */
router.get(
  '/notes/:notesId',
  authenticateToken,
  generalRateLimiter,
  getNotes
);

/**
 * GET /api/note-generator/file/:fileId/notes
 * Get all notes for a file
 */
router.get(
  '/file/:fileId/notes',
  authenticateToken,
  generalRateLimiter,
  getNotesByFileId
);

/**
 * POST /api/note-generator/notes/:notesId/regenerate
 * Regenerate notes with different settings
 */
router.post(
  '/notes/:notesId/regenerate',
  authenticateToken,
  generationRateLimiter,
  regenerateNotesEndpoint
);

/**
 * GET /api/note-generator/notes/:notesId/export/pdf
 * Export notes to PDF
 */
router.get(
  '/notes/:notesId/export/pdf',
  authenticateToken,
  generalRateLimiter,
  exportPDF
);

/**
 * GET /api/note-generator/notes/:notesId/copy
 * Copy notes to clipboard
 */
router.get(
  '/notes/:notesId/copy',
  authenticateToken,
  generalRateLimiter,
  copyNotes
);

/**
 * GET /api/note-generator/export/history
 * Get export history for user
 */
router.get(
  '/export/history',
  authenticateToken,
  generalRateLimiter,
  getExportHistoryEndpoint
);

/**
 * GET /api/note-generator/files
 * Get user's uploaded files
 */
router.get(
  '/files',
  authenticateToken,
  generalRateLimiter,
  getUserFiles
);

export default router;
