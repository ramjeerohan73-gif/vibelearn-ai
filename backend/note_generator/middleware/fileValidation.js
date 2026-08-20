import { isAllowedFileType, validateFileSize } from '../utils/fileHelpers.js';

/**
 * Middleware to validate uploaded file
 */
export function validateUpload(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    // Check file type
    if (!isAllowedFileType(req.file.originalname)) {
      return res.status(400).json({
        success: false,
        error: 'File type not allowed. Allowed types: PDF, DOC, DOCX, TXT, PPT, PPTX, JPG, PNG, WEBP, HEIC'
      });
    }

    // Check file size
    if (!validateFileSize(req.file.size)) {
      return res.status(400).json({
        success: false,
        error: 'File size exceeds maximum limit of 50MB'
      });
    }

    // Check if file is empty
    if (req.file.size === 0) {
      return res.status(400).json({
        success: false,
        error: 'File is empty'
      });
    }

    next();
  } catch (error) {
    console.error('File validation error:', error);
    return res.status(500).json({
      success: false,
      error: 'File validation failed'
    });
  }
}

/**
 * Middleware to check for malicious file patterns
 */
export function checkMaliciousPatterns(req, res, next) {
  try {
    if (!req.file) {
      return next();
    }

    const filename = req.file.originalname.toLowerCase();

    // Check for suspicious patterns
    const maliciousPatterns = [
      /\.exe$/i,
      /\.bat$/i,
      /\.cmd$/i,
      /\.sh$/i,
      /\.scr$/i,
      /\.vbs$/i,
      /\.js$/i,
      /\.jar$/i,
      /\.\./,  // Directory traversal
      /^\.ht/,  // Hidden files
      /<script/i,  // Script tags in filename
    ];

    for (const pattern of maliciousPatterns) {
      if (pattern.test(filename)) {
        return res.status(400).json({
          success: false,
          error: 'File name contains malicious patterns'
        });
      }
    }

    next();
  } catch (error) {
    console.error('Malicious pattern check error:', error);
    return res.status(500).json({
      success: false,
      error: 'File security check failed'
    });
  }
}
