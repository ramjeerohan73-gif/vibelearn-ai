import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

let firebaseApp = null;

function initializeFirebaseAdmin() {
  // Check if already initialized (singleton pattern)
  if (firebaseApp) {
    return firebaseApp;
  }

  // Check if Firebase Admin is already initialized by getApps()
  const existingApps = getApps();
  if (existingApps.length > 0) {
    firebaseApp = existingApps[0];
    console.log('Firebase Admin SDK already initialized, using existing instance');
    return firebaseApp;
  }

  // Check if we have the required environment variables
  const hasFirebaseConfig = Boolean(
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  );

  if (!hasFirebaseConfig) {
    console.warn('Firebase Admin SDK configuration missing. Premium features will be disabled.');
    return null;
  }

  try {
    const serviceAccount = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    };

    firebaseApp = initializeApp({
      credential: cert(serviceAccount)
    }, 'vibelearn-backend'); // Add app name for clarity

    console.log('Firebase Admin SDK initialized successfully');
    return firebaseApp;
  } catch (error) {
    console.error('Failed to initialize Firebase Admin SDK:', error);
    return null;
  }
}

function getFirestoreInstance() {
  const app = initializeFirebaseAdmin();
  if (!app) return null;
  return getFirestore(app);
}

function getAuthInstance() {
  const app = initializeFirebaseAdmin();
  if (!app) return null;
  return getAuth(app);
}

export { initializeFirebaseAdmin, getFirestoreInstance as getFirestore, getAuthInstance as getAuth };
