import { getFirestore } from '../config/firebaseAdmin.js';
import { FieldValue } from 'firebase-admin/firestore';

const DAILY_REQUEST_LIMIT = 50;

/**
 * Check if a user is premium based on their email
 * @param {string} email - User's email address
 * @returns {Promise<boolean>} - True if user is premium
 */
async function isPremiumUser(email) {
  try {
    const db = getFirestore();
    if (!db) {
      console.warn('Firestore not available, treating user as free tier');
      return false;
    }

    const premiumUsersRef = db.collection('premiumUsers');
    const snapshot = await premiumUsersRef.where('email', '==', email.toLowerCase()).limit(1).get();

    if (snapshot.empty) {
      return false;
    }

    const doc = snapshot.docs[0];
    const data = doc.data();

    // Check if the user has premium role and is active
    return data.role === 'premium' && data.active !== false;
  } catch (error) {
    console.error('Error checking premium status:', error);
    return false;
  }
}

/**
 * Get user's daily usage count
 * @param {string} userUid - User's unique identifier
 * @returns {Promise<{date: string, requestCount: number, lastUpdated: number}>}
 */
async function getUserUsage(userUid) {
  try {
    const db = getFirestore();
    if (!db) {
      return { date: getUTCDateString(), requestCount: 0, lastUpdated: Date.now() };
    }

    const usageRef = db.collection('voiceTutorUsage').doc(userUid);
    const doc = await usageRef.get();

    if (!doc.exists) {
      return { date: getUTCDateString(), requestCount: 0, lastUpdated: Date.now() };
    }

    const data = doc.data();
    const today = getUTCDateString();

    // Reset if it's a new day
    if (data.date !== today) {
      await usageRef.set({
        date: today,
        requestCount: 0,
        lastUpdated: FieldValue.serverTimestamp()
      });
      return { date: today, requestCount: 0, lastUpdated: Date.now() };
    }

    return {
      date: data.date,
      requestCount: data.requestCount || 0,
      lastUpdated: data.lastUpdated ? data.lastUpdated.toDate().getTime() : Date.now()
    };
  } catch (error) {
    console.error('Error getting user usage:', error);
    return { date: getUTCDateString(), requestCount: 0, lastUpdated: Date.now() };
  }
}

/**
 * Increment user's daily usage count
 * @param {string} userUid - User's unique identifier
 * @returns {Promise<number>} - New request count
 */
async function incrementUserUsage(userUid) {
  try {
    const db = getFirestore();
    if (!db) {
      return 0;
    }

    const usageRef = db.collection('voiceTutorUsage').doc(userUid);
    const today = getUTCDateString();

    const doc = await usageRef.get();
    let currentCount = 0;

    if (doc.exists) {
      const data = doc.data();
      // Reset if it's a new day
      if (data.date !== today) {
        currentCount = 0;
      } else {
        currentCount = data.requestCount || 0;
      }
    }

    const newCount = currentCount + 1;

    await usageRef.set({
      date: today,
      requestCount: newCount,
      lastUpdated: FieldValue.serverTimestamp()
    });

    return newCount;
  } catch (error) {
    console.error('Error incrementing user usage:', error);
    return 0;
  }
}

/**
 * Check if user can make an AI request
 * @param {string} userUid - User's unique identifier
 * @param {string} email - User's email address
 * @returns {Promise<{allowed: boolean, reason?: string, remaining?: number}>}
 */
async function canMakeRequest(userUid, email) {
  try {
    // Check if user is premium
    const premium = await isPremiumUser(email);
    
    if (premium) {
      // Premium users have unlimited access
      return { allowed: true, remaining: Infinity };
    }

    // Check daily usage for free users
    const usage = await getUserUsage(userUid);
    const remaining = DAILY_REQUEST_LIMIT - usage.requestCount;

    if (remaining <= 0) {
      return {
        allowed: false,
        reason: 'DAILY_LIMIT_REACHED',
        remaining: 0
      };
    }

    return { allowed: true, remaining };
  } catch (error) {
    console.error('Error checking request allowance:', error);
    // Fail open - allow request if there's an error
    return { allowed: true, remaining: DAILY_REQUEST_LIMIT };
  }
}

/**
 * Get current UTC date string in YYYY-MM-DD format
 * Uses UTC time to ensure consistent daily resets regardless of server timezone
 * @returns {string}
 */
function getUTCDateString() {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export {
  isPremiumUser,
  getUserUsage,
  incrementUserUsage,
  canMakeRequest,
  DAILY_REQUEST_LIMIT
};
