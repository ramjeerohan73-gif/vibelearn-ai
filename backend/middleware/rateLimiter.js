import rateLimit from 'express-rate-limit';

/**
 * General rate limiter for API routes
 * Limits requests to prevent abuse
 */
export const generalRateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

/**
 * Strict rate limiter for AI-powered endpoints
 * More restrictive to prevent API key abuse
 */
export const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // Limit each IP to 20 AI requests per minute
  message: {
    success: false,
    error: 'Too many AI requests. Please wait before making more requests.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Strict rate limiter for audio upload endpoints
 * Prevents abuse of file upload functionality
 */
export const uploadRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 uploads per minute
  message: {
    success: false,
    error: 'Too many upload attempts. Please wait before uploading more files.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Moderate rate limiter for content generation
 * Balances user experience with API costs
 */
export const contentGenerationRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 15, // Limit each IP to 15 content generation requests per 5 minutes
  message: {
    success: false,
    error: 'Too many content generation requests. Please wait a moment.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Per-user rate limiter using user ID
 * This is a factory function that creates a rate limiter for specific user-based limits
 */
export const createUserRateLimiter = (windowMs, maxRequests) => {
  return rateLimit({
    windowMs,
    max: maxRequests,
    keyGenerator: (req) => {
      // Use user ID if authenticated, otherwise use IP
      return req.user?.id || req.ip;
    },
    message: {
      success: false,
      error: 'Rate limit exceeded for your account.'
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

/**
 * Speaking practice specific rate limiter
 * Limits practice session creation and analysis
 */
export const speakingPracticeRateLimiter = createUserRateLimiter(
  60 * 60 * 1000, // 1 hour
  50 // 50 practice sessions per hour per user
);
