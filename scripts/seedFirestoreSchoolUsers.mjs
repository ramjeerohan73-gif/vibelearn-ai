import admin from 'firebase-admin'

const seedUsers = [
  { email: 'ramjeerohan0@gmail.com', role: 'student', classId: 'class_1' },
  { email: 'kdr_305314@akesp.net', role: 'student', classId: 'class_1' },
  { email: 'ramjeeganga02@gmail.com', role: 'student', classId: 'class_1' },
  { email: 'rearamjee@gmail.com', role: 'teacher', classId: 'class_1' },
]

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && !process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
  throw new Error('Set GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT_JSON before running this seed.')
}

const credential = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
  ? admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON))
  : admin.credential.applicationDefault()

admin.initializeApp({ credential })

const auth = admin.auth()
const db = admin.firestore()

async function getUidByEmail(email) {
  const user = await auth.getUserByEmail(email)
  return user.uid
}

async function seed() {
  const resolvedUsers = []

  for (const user of seedUsers) {
    const uid = await getUidByEmail(user.email)
    resolvedUsers.push({ ...user, uid })
    await db.collection('users').doc(uid).set(
      {
        email: user.email,
        role: user.role,
        classId: user.classId,
      },
      { merge: true }
    )
  }

  const teacher = resolvedUsers.find((user) => user.role === 'teacher')
  const students = resolvedUsers.filter((user) => user.role === 'student').map((user) => user.uid)

  await db.collection('classes').doc('class_1').set(
    {
      teacherId: teacher?.uid ?? null,
      students,
    },
    { merge: true }
  )

  console.log(`Seeded ${resolvedUsers.length} users and classes/class_1.`)
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
