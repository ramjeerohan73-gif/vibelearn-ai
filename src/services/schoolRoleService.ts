import { collection, getDocs, query, where } from 'firebase/firestore'
import { firestoreDb } from '../lib/firebase'
import type { PremiumUserRecord } from '../types/auth'

/**
 * School Role-Based Access Service
 * Handles strict role-based filtering for teachers and students
 */

function normalizeText(value: string | null | undefined): string {
  return (value ?? '').trim().toLowerCase()
}

/**
 * Get all students matching teacher's class, section, and campus
 * STRICT FILTERING: All three must match exactly
 */
export async function getStudentsForTeacher(
  teacherClass: string,
  teacherSection: string,
  teacherCampus: string
): Promise<PremiumUserRecord[]> {
  if (!firestoreDb) return []

  const snapshot = await getDocs(collection(firestoreDb, 'premium_users'))
  
  return snapshot.docs
    .map((docSnap) => {
      const data = docSnap.data() as Partial<PremiumUserRecord>
      const role = data.role === 'student' || data.role === 'teacher' ? data.role : undefined
      if (!role) return null
      return {
        id: docSnap.id,
        email: data.email || '',
        role,
        class: data.class || '',
        section: data.section || '',
        campus: data.campus || '',
        premium: data.premium || false,
        active: data.active !== false,
        createdAt: data.createdAt || new Date().toISOString(),
      }
    })
    .filter((user): user is NonNullable<typeof user> => {
      if (!user) return false
      // Filter for students only
      if (user.role !== 'student') return false
      
      // STRICT FILTERING: All three must match
      const classMatch = normalizeText(user.class) === normalizeText(teacherClass)
      const sectionMatch = normalizeText(user.section) === normalizeText(teacherSection)
      const campusMatch = normalizeText(user.campus) === normalizeText(teacherCampus)
      
      return classMatch && sectionMatch && campusMatch
    }) as PremiumUserRecord[]
}

/**
 * Get teacher record by email
 */
export async function getTeacherByEmail(email: string): Promise<PremiumUserRecord | null> {
  if (!firestoreDb) return null

  const normalizedEmail = normalizeText(email)
  const snapshot = await getDocs(
    query(collection(firestoreDb, 'premium_users'), where('email', '==', normalizedEmail))
  )

  if (snapshot.empty) return null

  const docSnap = snapshot.docs[0]
  const data = docSnap.data() as Partial<PremiumUserRecord>

  if (data.role !== 'teacher') return null

  return {
    id: docSnap.id,
    email: data.email || '',
    role: data.role,
    class: data.class || '',
    section: data.section || '',
    campus: data.campus || '',
    premium: data.premium || false,
    active: data.active !== false,
    createdAt: data.createdAt || new Date().toISOString(),
  }
}

/**
 * Get student record by email
 */
export async function getStudentByEmail(email: string): Promise<PremiumUserRecord | null> {
  if (!firestoreDb) return null

  const normalizedEmail = normalizeText(email)
  const snapshot = await getDocs(
    query(collection(firestoreDb, 'premium_users'), where('email', '==', normalizedEmail))
  )

  if (snapshot.empty) return null

  const docSnap = snapshot.docs[0]
  const data = docSnap.data() as Partial<PremiumUserRecord>

  if (data.role !== 'student') return null

  return {
    id: docSnap.id,
    email: data.email || '',
    role: data.role,
    class: data.class || '',
    section: data.section || '',
    campus: data.campus || '',
    premium: data.premium || false,
    active: data.active !== false,
    createdAt: data.createdAt || new Date().toISOString(),
  }
}

/**
 * Check if a teacher can access a specific student
 * STRICT RULE: class + section + campus must all match
 */
export function canTeacherAccessStudent(
  teacher: PremiumUserRecord,
  student: PremiumUserRecord
): boolean {
  if (teacher.role !== 'teacher' || student.role !== 'student') return false

  const classMatch = normalizeText(teacher.class) === normalizeText(student.class)
  const sectionMatch = normalizeText(teacher.section) === normalizeText(student.section)
  const campusMatch = normalizeText(teacher.campus) === normalizeText(student.campus)

  return classMatch && sectionMatch && campusMatch
}
