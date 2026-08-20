import crypto from 'crypto';

/**
 * CSRF Protection Middleware
 * Generates and validates CSRF tokens for state-changing operations
 */

// Store tokens in memory (in production, use Redis or database)
const tokenStore = new Map();

const TOKEN_EXPIRY = 3600000; // 1 hour in milliseconds

/**
 * Generate CSRF token
 */
export function generateCSRFToken(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + TOKEN_EXPIRY;
  
  tokenStore.set(userId, { token, expiresAt });
  
  // Clean up expired tokens periodically
  cleanupExpiredTokens();
  
  return token;
}

/**
 * Validate CSRF token
 */
export function validateCSRFToken(userId, token) {
  const stored = tokenStore.get(userId);
  
  if (!stored) {
    return false;
  }
  
  if (Date.now() > stored.expiresAt) {
    tokenStore.delete(userId);
    return false;
  }
  
  return stored.token === token;
}

/**
 * Clean up expired tokens
 */
function cleanupExpiredTokens() {
  const now = Date.now();
  
  for (const [userId, data] of tokenStore.entries()) {
    if (now > data.expiresAt) {
      tokenStore.delete(userId);
    }
  }
}

/**
 * CSRF middleware for Express
 * Validates CSRF token for POST, PUT, DELETE, PATCH requests
 */
export function csrfProtection(req, res, next) {
  // Skip CSRF for GET, HEAD, OPTIONS requests
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  
  // Skip CSRF if user is not authenticated
  if (!req.user) {
    return next();
  }
  
  const csrfToken = req.headers['x-csrf-token'] || req.body._csrf;
  
  if (!csrfToken) {
    return res.status(403).json({
      success: false,
      error: 'CSRF token missing',
      code: 'CSRF_TOKEN_MISSING'
    });
  }
  
  const isValid = validateCSRFToken(req.user.id, csrfToken);
  
  if (!isValid) {
    return res.status(403).json({
      success: false,
      error: 'Invalid CSRF token',
      code: 'CSRF_TOKEN_INVALID'
    });
  }
  
  next();
}

/**
 * Middleware to add CSRF token to response
 */
export function addCSRFToken(req, res, next) {
  if (req.user) {
    const token = generateCSRFToken(req.user.id);
    res.setHeader('X-CSRF-Token', token);
  }
  next();
}
