import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { firestoreDb } from '../lib/firebase'
import type { AppRole } from '../types/auth'

export async function trackActivity(input: {
  uid: string
  role: AppRole
  campusId: string
  classId: string
  sectionId: string
  action: string
}): Promise<void> {
  if (!firestoreDb) {
    console.warn('Firestore is not configured. Activity tracking disabled.')
    return
  }

  try {
    await addDoc(collection(firestoreDb, 'activities'), {
      uid: input.uid,
      role: input.role,
      campusId: input.campusId,
      classId: input.classId,
      sectionId: input.sectionId,
      action: input.action,
      timestamp: serverTimestamp(),
    })
  } catch (error) {
    console.error('Failed to track activity:', error)
  }
}

export async function trackLogin(uid: string, role: AppRole, campusId: string, classId: string, sectionId: string): Promise<void> {
  await trackActivity({
    uid,
    role,
    campusId,
    classId,
    sectionId,
    action: 'login',
  })
}

export async function trackLogout(uid: string, role: AppRole, campusId: string, classId: string, sectionId: string): Promise<void> {
  await trackActivity({
    uid,
    role,
    campusId,
    classId,
    sectionId,
    action: 'logout',
  })
}

export async function trackVerification(uid: string, role: AppRole, campusId: string, classId: string, sectionId: string): Promise<void> {
  await trackActivity({
    uid,
    role,
    campusId,
    classId,
    sectionId,
    action: 'verification_completed',
  })
}

export async function trackUsernameCreation(uid: string, role: AppRole, campusId: string, classId: string, sectionId: string): Promise<void> {
  await trackActivity({
    uid,
    role,
    campusId,
    classId,
    sectionId,
    action: 'username_created',
  })
}
