/**
 * Input Sanitization Utilities
 * Protects against XSS and injection attacks
 */

/**
 * Sanitize string input by removing potentially dangerous characters
 */
export function sanitizeString(input) {
  if (typeof input !== 'string') {
    return '';
  }
  
  // Remove null bytes
  let sanitized = input.replace(/\0/g, '');
  
  // Remove control characters except newlines and tabs
  sanitized = sanitized.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '');
  
  // Trim whitespace
  sanitized = sanitized.trim();
  
  return sanitized;
}

/**
 * Sanitize text for display (basic XSS protection)
 * Note: React automatically escapes JSX, but this provides additional protection
 */
export function sanitizeText(input) {
  if (typeof input !== 'string') {
    return '';
  }
  
  // HTML entity encode
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;'
  };
  
  const reg = /[&<>"'/]/gi;
  
  return input.replace(reg, (match) => map[match]);
}

/**
 * Sanitize JSON input
 */
export function sanitizeJSON(input) {
  try {
    const parsed = JSON.parse(input);
    
    // Recursively sanitize strings in the object
    const sanitizeObject = (obj) => {
      if (typeof obj === 'string') {
        return sanitizeString(obj);
      }
      
      if (Array.isArray(obj)) {
        return obj.map(sanitizeObject);
      }
      
      if (obj !== null && typeof obj === 'object') {
        const sanitized = {};
        for (const key in obj) {
          if (obj.hasOwnProperty(key)) {
            sanitized[sanitizeString(key)] = sanitizeObject(obj[key]);
          }
        }
        return sanitized;
      }
      
      return obj;
    };
    
    return sanitizeObject(parsed);
  } catch (error) {
    console.error('JSON sanitization error:', error);
    return null;
  }
}

/**
 * Validate and sanitize email
 */
export function sanitizeEmail(email) {
  if (typeof email !== 'string') {
    return '';
  }
  
  const sanitized = sanitizeString(email.toLowerCase());
  
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (emailRegex.test(sanitized)) {
    return sanitized;
  }
  
  return '';
}

/**
 * Sanitize filename
 */
export function sanitizeFilename(filename) {
  if (typeof filename !== 'string') {
    return '';
  }
  
  // Remove path traversal attempts
  let sanitized = filename.replace(/\.\./g, '');
  sanitized = sanitized.replace(/[\/\\]/g, '');
  sanitized = sanitized.replace(/\0/g, '');
  
  // Keep only safe characters
  sanitized = sanitized.replace(/[^a-zA-Z0-9._-]/g, '');
  
  // Limit length
  if (sanitized.length > 255) {
    sanitized = sanitized.substring(0, 255);
  }
  
  return sanitized;
}

/**
 * Sanitize SQL parameter (additional layer of protection)
 * Note: Parameterized queries should always be used
 */
export function sanitizeSQLParam(input) {
  if (typeof input !== 'string') {
    return '';
  }
  
  // Remove SQL injection patterns
  let sanitized = input.replace(/['";\\]/g, '');
  sanitized = sanitized.replace(/--/g, '');
  sanitized = sanitized.replace(/\/\*/g, '');
  sanitized = sanitized.replace(/\*\//g, '');
  
  return sanitized;
}

/**
 * Validate and sanitize language code
 */
export function sanitizeLanguageCode(code) {
  if (typeof code !== 'string') {
    return '';
  }
  
  const sanitized = sanitizeString(code);
  
  // Allow only common language codes (2-3 letters)
  const langRegex = /^[a-z]{2,3}$/i;
  
  if (langRegex.test(sanitized)) {
    return sanitized.toLowerCase();
  }
  
  return '';
}

/**
 * Validate and sanitize difficulty level
 */
export function sanitizeDifficulty(difficulty) {
  if (typeof difficulty !== 'string') {
    return '';
  }
  
  const sanitized = sanitizeString(difficulty).toLowerCase();
  
  const validLevels = ['beginner', 'intermediate', 'advanced'];
  
  if (validLevels.includes(sanitized)) {
    return sanitized;
  }
  
  return '';
}

/**
 * Validate and sanitize practice mode
 */
export function sanitizeMode(mode) {
  if (typeof mode !== 'string') {
    return '';
  }
  
  const sanitized = sanitizeString(mode).toLowerCase();
  
  const validModes = ['basic', 'intermediate', 'advanced'];
  
  if (validModes.includes(sanitized)) {
    return sanitized;
  }
  
  return '';
}

/**
 * Sanitize user feedback text
 */
export function sanitizeFeedback(feedback) {
  if (typeof feedback !== 'string') {
    return '';
  }
  
  // Allow basic formatting but remove dangerous content
  let sanitized = sanitizeString(feedback);
  
  // Remove script tags and event handlers
  sanitized = sanitized.replace(/<script[^>]*>.*?<\/script>/gis, '');
  sanitized = sanitized.replace(/on\w+\s*=/gi, '');
  
  // Limit length
  if (sanitized.length > 10000) {
    sanitized = sanitized.substring(0, 10000);
  }
  
  return sanitized;
}

/**
 * Sanitize AI transcription text
 */
export function sanitizeTranscription(transcription) {
  if (typeof transcription !== 'string') {
    return '';
  }
  
  const sanitized = sanitizeString(transcription);
  
  // Limit length
  if (sanitized.length > 5000) {
    sanitized = sanitized.substring(0, 5000);
  }
  
  return sanitized;
}

export default {
  sanitizeString,
  sanitizeText,
  sanitizeJSON,
  sanitizeEmail,
  sanitizeFilename,
  sanitizeSQLParam,
  sanitizeLanguageCode,
  sanitizeDifficulty,
  sanitizeMode,
  sanitizeFeedback,
  sanitizeTranscription
};
