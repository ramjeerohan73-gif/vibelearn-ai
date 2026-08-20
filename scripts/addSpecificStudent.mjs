import { initializeApp } from 'firebase/app'
import { doc, getFirestore, setDoc, getDoc, serverTimestamp, query, collection, where, getDocs } from 'firebase/firestore'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// Load environment variables from .env file manually
const envPath = resolve(process.cwd(), '.env')
const envContent = readFileSync(envPath, 'utf-8')
const envVars = Object.fromEntries(
  envContent.split('\n')
    .filter(line => line.trim() && !line.startsWith('#'))
    .map(line => line.split('=').map(v => v.trim()))
)

const firebaseConfig = {
  apiKey: envVars.VITE_FIREBASE_API_KEY,
  authDomain: envVars.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: envVars.VITE_FIREBASE_PROJECT_ID,
  storageBucket: envVars.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: envVars.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: envVars.VITE_FIREBASE_APP_ID,
}

if (!firebaseConfig.apiKey || !firebaseConfig.authDomain || !firebaseConfig.projectId || !firebaseConfig.appId) {
  throw new Error('Missing VITE_FIREBASE_* environment variables.')
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

// User details from the request
const userEmail = 'kdr_305314@akesp.net'
const userDetails = {
  role: 'student',
  campusId: 'aga khan',
  classId: '10',
  sectionId: 'A',
  secretCode: '0000',
  verified: true,
  accessMode: 'premium',
}

async function updateUserByEmail() {
  try {
    // Find user by email in Firestore
    const usersRef = collection(db, 'users')
    const q = query(usersRef, where('email', '==', userEmail))
    const querySnapshot = await getDocs(q)

    if (querySnapshot.empty) {
      console.log(`No user found with email ${userEmail}.`)
      console.log('Please sign up first to create the Firebase Auth account, then run this script again.')
      return
    }

    // Update all matching users (should be only one)
    const updates = []
    querySnapshot.forEach((doc) => {
      console.log(`Found user with UID: ${doc.id}`)
      updates.push(setDoc(doc.ref, {
        ...userDetails,
        email: userEmail,
        lastLogin: serverTimestamp(),
      }, { merge: true }))
    })

    await Promise.all(updates)
    console.log('User updated successfully!')
    console.log('User details:', { email: userEmail, ...userDetails })
  } catch (error) {
    console.error('Error updating user:', error)
    process.exit(1)
  }
}

updateUserByEmail()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
