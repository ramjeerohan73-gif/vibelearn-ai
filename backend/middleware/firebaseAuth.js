import { getAuth } from '../config/firebaseAdmin.js';
import { query } from '../config/database.js';
import { generateCSRFToken } from './csrf.js';

/**
 * Firebase Authentication middleware
 * Verifies Firebase ID tokens and attaches user to request
 */
export async function authenticateFirebase(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        error: 'Access denied. No token provided.' 
      });
    }

    const token = authHeader.substring(7);
    const firebaseAuth = getAuth();

    if (!firebaseAuth) {
      return res.status(500).json({ 
        success: false, 
        error: 'Firebase Admin SDK not configured.' 
      });
    }

    // Verify Firebase ID token
    const decodedToken = await firebaseAuth.verifyIdToken(token, true);
    
    if (!decodedToken || !decodedToken.uid) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid or expired Firebase token.' 
      });
    }

    // Fetch user from database using Firebase UID
    const userResult = await query(
      `SELECT id, firebase_uid, full_name, email, role, account_type, 
              campus_id, class_id, section_id, status 
       FROM users 
       WHERE firebase_uid = $1 AND status = 'active'`,
      [decodedToken.uid]
    );

    if (userResult.rows.length === 0) {
      // User not found in database - this might be a new Firebase user
      // For now, we'll create a minimal user record or return error
      // depending on your registration flow
      return res.status(401).json({ 
        success: false, 
        error: 'User not found in database. Please complete registration.' 
      });
    }

    req.user = userResult.rows[0];
    req.token = token;
    req.firebaseUid = decodedToken.uid;
    res.setHeader('X-CSRF-Token', generateCSRFToken(req.user.id));
    next();
  } catch (error) {
    console.error('Firebase authentication error:', error);
    
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({ 
        success: false, 
        error: 'Firebase token expired.' 
      });
    }
    
    if (error.code === 'auth/id-token-revoked') {
      return res.status(401).json({ 
        success: false, 
        error: 'Firebase token revoked.' 
      });
    }
    
    if (error.code === 'auth/argument-error' || error.code === 'auth/invalid-id-token') {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid Firebase token.' 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      error: 'Authentication failed.' 
    });
  }
}

/**
 * Hybrid authentication middleware
 * Tries Firebase authentication first, falls back to custom JWT
 */
export async function authenticateHybrid(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        error: 'Access denied. No token provided.' 
      });
    }

    const token = authHeader.substring(7);
    
    // Try Firebase authentication first
    const firebaseAuth = getAuth();
    if (firebaseAuth) {
      try {
        const decodedToken = await firebaseAuth.verifyIdToken(token, false);
        
        if (decodedToken && decodedToken.uid) {
          // Firebase token valid - fetch user from database
          const userResult = await query(
            `SELECT id, firebase_uid, full_name, email, role, account_type, 
                    campus_id, class_id, section_id, status 
             FROM users 
             WHERE firebase_uid = $1 AND status = 'active'`,
            [decodedToken.uid]
          );

          if (userResult.rows.length > 0) {
            req.user = userResult.rows[0];
            req.token = token;
            req.firebaseUid = decodedToken.uid;
            req.authType = 'firebase';
            res.setHeader('X-CSRF-Token', generateCSRFToken(req.user.id));
            return next();
          } else {
            // Firebase token valid but user not in database - reject immediately
            // This prevents bypassing Firebase auth with custom JWT
            return res.status(401).json({ 
              success: false, 
              error: 'User not found in database. Please complete registration.' 
            });
          }
        }
      } catch (firebaseError) {
        // Firebase auth failed, will try custom JWT below
        console.log('Firebase auth failed, trying custom JWT:', firebaseError.message);
      }
    }
    
    // Fall back to custom JWT authentication
    const { verifyToken } = await import('./auth.js');
    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid or expired token.' 
      });
    }

    // Fetch fresh user data from database
    const userResult = await query(
      `SELECT id, firebase_uid, full_name, email, role, account_type, 
              campus_id, class_id, section_id, status 
       FROM users 
       WHERE id = $1 AND status = 'active'`,
      [decoded.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ 
        success: false, 
        error: 'User not found or inactive.' 
      });
    }

    req.user = userResult.rows[0];
    req.token = token;
    req.authType = 'custom';
    res.setHeader('X-CSRF-Token', generateCSRFToken(req.user.id));
    next();
  } catch (error) {
    console.error('Hybrid authentication error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Authentication failed.' 
    });
  }
}
