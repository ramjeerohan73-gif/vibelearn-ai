import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore'
import { firestoreDb } from '../lib/firebase'
import type { AppRole, FirestoreUser } from '../types/auth'

function toClassIds(value: unknown, fallback: string | null) {
  const ids = Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
  return fallback && !ids.includes(fallback) ? [fallback, ...ids] : ids
}

function normalizeRole(value: unknown): AppRole {
  if (value === 'admin' || value === 'teacher' || value === 'premium_student') return value as AppRole
  return 'student'
}

function normalizeFirestoreUser(id: string, data: Record<string, unknown>): FirestoreUser {
  const classId = typeof data.classId === 'string' ? data.classId : ''
  const campusId = typeof data.campusId === 'string' ? data.campusId : ''
  return {
    id,
    email: typeof data.email === 'string' ? data.email : '',
    role: normalizeRole(data.role),
    classId,
    campusId,
    sectionId: typeof data.sectionId === 'string' ? data.sectionId : '',
    secretCode: typeof data.secretCode === 'string' ? data.secretCode : '',
    verified: data.verified === true,
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
    lastLogin: typeof data.lastLogin === 'string' ? data.lastLogin : undefined,
    accountType: typeof data.accountType === 'string' ? data.accountType : undefined,
    // Extended properties
    classIds: toClassIds(data.classIds, classId),
    premium: data.premium === true,
    teacherId: typeof data.teacherId === 'string' ? data.teacherId : null,
    schoolClass: typeof data.schoolClass === 'string' ? data.schoolClass : null,
    section: typeof data.section === 'string' ? data.section : null,
    campus: typeof data.campus === 'string' ? data.campus : null,
  }
}

export async function getFirestoreUserByUid(uid: string): Promise<FirestoreUser | null> {
  if (!firestoreDb) return null

  const snapshot = await getDoc(doc(firestoreDb, 'users', uid))
  if (!snapshot.exists()) return null
  return normalizeFirestoreUser(snapshot.id, snapshot.data() as Record<string, unknown>)
}

export async function getFirestoreUserByEmail(email: string): Promise<FirestoreUser | null> {
  if (!firestoreDb) return null

  const snapshot = await getDocs(
    query(collection(firestoreDb, 'users'), where('email', '==', email.toLowerCase()), limit(1))
  )
  if (snapshot.empty) return null
  const docSnap = snapshot.docs[0]
  return normalizeFirestoreUser(docSnap.id, docSnap.data() as Record<string, unknown>)
}

export async function getFirestoreUser(uid: string, email: string | null): Promise<FirestoreUser | null> {
  const byUid = await getFirestoreUserByUid(uid)
  if (byUid) return byUid
  if (email) return getFirestoreUserByEmail(email)
  return null
}

export async function getStudentsByClassId(classId: string): Promise<FirestoreUser[]> {
  if (!firestoreDb || !classId) return []

  const snapshot = await getDocs(
    query(
      collection(firestoreDb, 'users'),
      where('classId', '==', classId)
    )
  )

  return snapshot.docs
    .map((docSnap) => normalizeFirestoreUser(docSnap.id, docSnap.data() as Record<string, unknown>))
    .filter((user) => user.role === 'student' || user.role === 'premium_student')
}

export async function getStudentsByClassIds(classIds: string[]): Promise<FirestoreUser[]> {
  const uniqueClassIds = Array.from(new Set(classIds.filter(Boolean)))
  const rows = await Promise.all(uniqueClassIds.map((classId) => getStudentsByClassId(classId)))
  const users = new Map<string, FirestoreUser>()
  rows.flat().forEach((user) => users.set(user.id, user))
  return Array.from(users.values())
}
