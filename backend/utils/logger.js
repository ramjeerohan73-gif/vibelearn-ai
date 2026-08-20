import fs from 'fs';
import path from 'path';

// Log directory
const logDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// Log file paths
const errorLogPath = path.join(logDir, 'error.log');
const accessLogPath = path.join(logDir, 'access.log');
const apiLogPath = path.join(logDir, 'api.log');

/**
 * Write to log file
 */
function writeToFile(filePath, message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  
  fs.appendFile(filePath, logMessage, (err) => {
    if (err) {
      console.error('Failed to write to log file:', err);
    }
  });
}

/**
 * Log error
 */
export function logError(error, context = {}) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorStack = error instanceof Error ? error.stack : '';
  
  const logEntry = `ERROR: ${errorMessage} | Context: ${JSON.stringify(context)} | Stack: ${errorStack}`;
  
  console.error(logEntry);
  writeToFile(errorLogPath, logEntry);
}

/**
 * Log API request
 */
export function logAPIRequest(req, res, next) {
  const startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logEntry = `API ${req.method} ${req.path} | Status: ${res.statusCode} | Duration: ${duration}ms | IP: ${req.ip} | User: ${req.user?.id || 'anonymous'}`;
    
    console.log(logEntry);
    writeToFile(apiLogPath, logEntry);
  });
  
  next();
}

/**
 * Log access
 */
export function logAccess(message) {
  const logEntry = `ACCESS: ${message}`;
  
  console.log(logEntry);
  writeToFile(accessLogPath, logEntry);
}

/**
 * Log info
 */
export function logInfo(message) {
  const logEntry = `INFO: ${message}`;
  
  console.log(logEntry);
  writeToFile(accessLogPath, logEntry);
}

/**
 * Log warning
 */
export function logWarning(message) {
  const logEntry = `WARNING: ${message}`;
  
  console.warn(logEntry);
  writeToFile(errorLogPath, logEntry);
}

/**
 * Custom error class for API errors
 */
export class APIError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.name = 'APIError';
  }
}

/**
 * Validation error
 */
export class ValidationError extends APIError {
  constructor(message) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

/**
 * Authentication error
 */
export class AuthenticationError extends APIError {
  constructor(message = 'Authentication failed') {
    super(message, 401, 'AUTHENTICATION_ERROR');
    this.name = 'AuthenticationError';
  }
}

/**
 * Authorization error
 */
export class AuthorizationError extends APIError {
  constructor(message = 'Insufficient permissions') {
    super(message, 403, 'AUTHORIZATION_ERROR');
    this.name = 'AuthorizationError';
  }
}

/**
 * Not found error
 */
export class NotFoundError extends APIError {
  constructor(message = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

/**
 * Rate limit error
 */
export class RateLimitError extends APIError {
  constructor(message = 'Rate limit exceeded') {
    super(message, 429, 'RATE_LIMIT_ERROR');
    this.name = 'RateLimitError';
  }
}

/**
 * Global error handler middleware
 */
export function errorHandler(err, req, res, next) {
  // Log the error
  logError(err, {
    path: req.path,
    method: req.method,
    ip: req.ip,
    userId: req.user?.id
  });

  // Handle different error types
  if (err instanceof APIError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.code
    });
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: 'Invalid token',
      code: 'INVALID_TOKEN'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: 'Token expired',
      code: 'TOKEN_EXPIRED'
    });
  }

  // Handle multer errors
  if (err.name === 'MulterError') {
    return res.status(400).json({
      success: false,
      error: err.message,
      code: 'FILE_UPLOAD_ERROR'
    });
  }

  // Handle database errors
  if (err.code && err.code.startsWith('SQLITE_')) {
    return res.status(500).json({
      success: false,
      error: 'Database error',
      code: 'DATABASE_ERROR'
    });
  }

  // Default error
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    code: 'INTERNAL_ERROR'
  });
}

/**
 * Async handler wrapper to catch errors in async route handlers
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Request logger middleware
 */
export function requestLogger(req, res, next) {
  const startTime = Date.now();
  
  // Log request details
  logInfo(`${req.method} ${req.path} - IP: ${req.ip}`);
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logMessage = `${req.method} ${req.path} - Status: ${res.statusCode} - Duration: ${duration}ms`;
    
    if (res.statusCode >= 400) {
      logWarning(logMessage);
    } else {
      logInfo(logMessage);
    }
  });
  
  next();
}
