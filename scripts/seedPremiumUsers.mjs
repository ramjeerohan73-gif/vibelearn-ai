import { initializeApp } from 'firebase/app'
import { doc, getFirestore, setDoc } from 'firebase/firestore'
import { config } from 'dotenv'
import premiumUsers from '../src/data/premiumUsers.json' with { type: 'json' }

// Load environment variables from .env file
config()

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
}

if (!firebaseConfig.apiKey || !firebaseConfig.authDomain || !firebaseConfig.projectId || !firebaseConfig.appId) {
  throw new Error('Missing VITE_FIREBASE_* environment variables.')
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase()
}

await Promise.all(
  premiumUsers.map((record) => {
    const email = normalizeEmail(record.email)
    if (!email) return Promise.resolve()
    return setDoc(doc(db, 'premium_users', email), {
      ...record,
      email,
      section: String(record.section ?? '').toUpperCase(),
      premium: record.premium === true,
      active: record.active !== false,
      createdAt: record.createdAt || new Date().toISOString(),
    }, { merge: true })
  })
)

console.log(`Seeded ${premiumUsers.length} premium_users records.`)
