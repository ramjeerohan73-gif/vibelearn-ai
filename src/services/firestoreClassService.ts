import { doc, getDoc } from 'firebase/firestore'
import { firestoreDb } from '../lib/firebase'
import type { FirestoreClass } from '../types/auth'

function normalizeClass(id: string, data: Record<string, unknown>): FirestoreClass {
  const students = Array.isArray(data.students)
    ? data.students.filter((value): value is string => typeof value === 'string')
    : []

  return {
    id,
    name: typeof data.name === 'string' ? data.name : '',
    campusId: typeof data.campusId === 'string' ? data.campusId : '',
    teacherId: typeof data.teacherId === 'string' ? data.teacherId : null,
    students,
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
  }
}

export async function getClassById(classId: string): Promise<FirestoreClass | null> {
  if (!firestoreDb || !classId) return null

  const snapshot = await getDoc(doc(firestoreDb, 'classes', classId))
  if (!snapshot.exists()) return null
  return normalizeClass(snapshot.id, snapshot.data() as Record<string, unknown>)
}
