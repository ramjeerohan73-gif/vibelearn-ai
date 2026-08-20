import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { randomUUID } from 'crypto';

// Configuration from environment variables
const MAX_AUDIO_FILE_SIZE = parseInt(process.env.MAX_AUDIO_FILE_SIZE) || 10 * 1024 * 1024; // 10MB default
const ALLOWED_AUDIO_FORMATS = (process.env.ALLOWED_AUDIO_FORMATS || 'audio/mpeg,audio/wav,audio/webm,audio/ogg').split(',');
const AUDIO_UPLOAD_DIR = process.env.AUDIO_UPLOAD_DIR || 'uploads/audio';

// Ensure upload directory exists
const uploadDir = path.join(process.cwd(), AUDIO_UPLOAD_DIR);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * Storage configuration for audio files
 * Files are stored with unique UUIDs to prevent conflicts
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Create user-specific subdirectory if authenticated
    let userUploadDir = uploadDir;
    if (req.user && req.user.id) {
      userUploadDir = path.join(uploadDir, req.user.id);
      if (!fs.existsSync(userUploadDir)) {
        fs.mkdirSync(userUploadDir, { recursive: true });
      }
    }
    cb(null, userUploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with original extension
    const uniqueId = randomUUID();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  }
});

/**
 * File filter to validate audio files
 * Checks file type and MIME type
 */
const fileFilter = (req, file, cb) => {
  // Check if file has a MIME type
  if (!file.mimetype) {
    return cb(new Error('File MIME type is required'), false);
  }

  // Check if MIME type is allowed
  if (!ALLOWED_AUDIO_FORMATS.includes(file.mimetype)) {
    return cb(new Error(`Invalid file type. Allowed types: ${ALLOWED_AUDIO_FORMATS.join(', ')}`), false);
  }

  // Check file extension
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExtensions = ['.mp3', '.wav', '.webm', '.ogg', '.m4a', '.aac'];
  
  if (!allowedExtensions.includes(ext)) {
    return cb(new Error(`Invalid file extension. Allowed extensions: ${allowedExtensions.join(', ')}`), false);
  }

  cb(null, true);
};

/**
 * Multer configuration for audio uploads
 */
export const audioUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_AUDIO_FILE_SIZE,
    files: 1 // Only allow single file upload
  }
});

/**
 * Middleware to handle audio upload errors
 */
export const handleAudioUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Multer-specific errors
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        error: `File size exceeds limit of ${MAX_AUDIO_FILE_SIZE / (1024 * 1024)}MB`
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: 'Only one file can be uploaded at a time'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: 'Unexpected file field'
      });
    }
    return res.status(400).json({
      success: false,
      error: err.message
    });
  }

  if (err) {
    // Other errors
    return res.status(400).json({
      success: false,
      error: err.message || 'File upload failed'
    });
  }

  next();
};

/**
 * Middleware to validate audio file after upload
 * Performs additional validation on the uploaded file
 */
export const validateAudioFile = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error: 'No audio file provided'
    });
  }

  // Additional validation can be added here
  // For example: checking actual audio format, duration, etc.

  next();
};

/**
 * Cleanup function to remove old audio files
 * Should be run periodically (e.g., via cron job)
 */
export const cleanupOldAudioFiles = (maxAgeDays = 7) => {
  const maxAgeMs = maxAgeDays * 24 * 60 * 60 * 1000;
  const now = Date.now();

  const cleanupDirectory = (dir) => {
    if (!fs.existsSync(dir)) return;

    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
      const filePath = path.join(dir, file);
      const stats = fs.statSync(filePath);

      if (stats.isDirectory()) {
        // Recursively clean subdirectories
        cleanupDirectory(filePath);
      } else if (stats.isFile()) {
        // Check if file is older than maxAge
        if (now - stats.mtimeMs > maxAgeMs) {
          try {
            fs.unlinkSync(filePath);
            console.log(`Deleted old audio file: ${filePath}`);
          } catch (error) {
            console.error(`Failed to delete file ${filePath}:`, error);
          }
        }
      }
    });
  };

  cleanupDirectory(uploadDir);
};

/**
 * Get audio file info
 * Returns metadata about an audio file
 */
export const getAudioFileInfo = (filePath) => {
  try {
    const stats = fs.statSync(filePath);
    return {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      extension: path.extname(filePath)
    };
  } catch (error) {
    console.error('Error getting audio file info:', error);
    return null;
  }
};

/**
 * Delete audio file
 * Safely removes an audio file from storage
 */
export const deleteAudioFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting audio file:', error);
    return false;
  }
};
