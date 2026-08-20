import { canMakeRequest, incrementUserUsage } from '../services/premiumService.js';

/**
 * Middleware to check if user can make AI requests
 * Checks premium status and daily usage limits
 */
export async function checkPremiumAndUsage(req, res, next) {
  try {
    // Get user identifier
    const userUid = req.user?.id || 
                    req.body?.studentId || 
                    req.query?.studentId || 
                    req.headers['x-student-id'] ||
                    req.headers['x-user-id'] ||
                    'guest-user';

    // Get user email (from auth if available, otherwise from headers/body)
    const userEmail = req.user?.email || 
                      req.body?.email || 
                      req.headers['x-user-email'] ||
                      null;

    // Check if user can make request
    const checkResult = await canMakeRequest(userUid, userEmail);

    if (!checkResult.allowed) {
      return res.status(429).json({
        success: false,
        error: 'Daily limit reached',
        code: 'DAILY_LIMIT_REACHED',
        message: 'You have reached your daily limit of 50 AI requests. Please try again tomorrow or upgrade to Premium for unlimited access.',
        remaining: checkResult.remaining
      });
    }

    // Attach usage info to request for later use
    req.usageInfo = {
      userUid,
      userEmail,
      remaining: checkResult.remaining,
      isPremium: checkResult.remaining === Infinity
    };

    next();
  } catch (error) {
    console.error('Premium check middleware error:', error);
    // Fail open - allow request if there's an error
    req.usageInfo = {
      userUid: 'guest-user',
      userEmail: null,
      remaining: 50,
      isPremium: false
    };
    next();
  }
}

/**
 * Middleware to increment usage after successful AI request
 * Should be used after the AI request is processed successfully
 */
export async function incrementUsage(req, res, next) {
  try {
    if (req.usageInfo && !req.usageInfo.isPremium) {
      await incrementUserUsage(req.usageInfo.userUid);
    }
    next();
  } catch (error) {
    console.error('Error incrementing usage:', error);
    // Don't block the response if usage increment fails
    next();
  }
}
