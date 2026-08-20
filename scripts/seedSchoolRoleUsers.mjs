import { initializeApp } from 'firebase/app'
import { doc, getFirestore, setDoc } from 'firebase/firestore'
import premiumUsers from '../src/data/premiumUsers.json' with { type: 'json' }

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

console.log('Seeding school role-based users to Firestore premium_users collection...')

await Promise.all(
  premiumUsers.map((record) => {
    const email = normalizeEmail(record.email)
    if (!email) return Promise.resolve()
    
    const docData = {
      email,
      role: record.role,
      class: String(record.class ?? '').trim(),
      section: String(record.section ?? '').trim().toUpperCase(),
      campus: String(record.campus ?? '').trim(),
      premium: record.premium === true,
      active: record.active !== false,
      createdAt: record.createdAt || new Date().toISOString(),
    }
    
    return setDoc(doc(db, 'premium_users', email), docData, { merge: true })
  })
)

console.log(`✅ Seeded ${premiumUsers.length} school role users to premium_users collection.`)
console.log('\n📋 Users seeded:')
premiumUsers.forEach((record) => {
  console.log(`  - ${record.email} | ${record.role} | Class: ${record.class} | Section: ${record.section} | Campus: ${record.campus}`)
})
console.log('\n🔥 STRICT FILTERING RULE:')
console.log('  Teachers can ONLY see students where:')
console.log('  student.class === teacher.class')
console.log('  AND student.section === teacher.section')
console.log('  AND student.campus === teacher.campus')
