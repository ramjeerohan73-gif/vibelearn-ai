import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import mime from 'mime-types';

/**
 * Generate a unique filename for uploaded files
 */
export function generateUniqueFilename(originalFilename) {
  const ext = path.extname(originalFilename);
  const uniqueId = uuidv4();
  return `${uniqueId}${ext}`;
}

/**
 * Get file type from extension
 */
export function getFileType(filename) {
  const ext = path.extname(filename).toLowerCase();
  const typeMap = {
    '.pdf': 'pdf',
    '.doc': 'doc',
    '.docx': 'docx',
    '.txt': 'txt',
    '.ppt': 'ppt',
    '.pptx': 'pptx',
    '.jpg': 'image',
    '.jpeg': 'image',
    '.png': 'image',
    '.webp': 'image',
    '.heic': 'image'
  };
  return typeMap[ext] || 'unknown';
}

/**
 * Get MIME type from filename
 */
export function getMimeType(filename) {
  return mime.lookup(filename) || 'application/octet-stream';
}

/**
 * Check if file type is allowed
 */
export function isAllowedFileType(filename) {
  const allowedTypes = process.env.ALLOWED_FILE_TYPES?.split(',') || 
    ['pdf', 'doc', 'docx', 'txt', 'ppt', 'pptx', 'jpg', 'png', 'webp', 'heic'];
  const fileType = getFileType(filename);
  return allowedTypes.includes(fileType);
}

/**
 * Validate file size
 */
export function validateFileSize(fileSize) {
  const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 52428800; // 50MB default
  return fileSize <= maxSize;
}

/**
 * Ensure upload directory exists
 */
export function ensureUploadDir(uploadDir) {
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
}

/**
 * Delete a file safely
 */
export function deleteFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
}

/**
 * Get file statistics
 */
export function getFileStats(filePath) {
  try {
    const stats = fs.statSync(filePath);
    return {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime
    };
  } catch (error) {
    console.error('Error getting file stats:', error);
    return null;
  }
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
