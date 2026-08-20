import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  type Unsubscribe,
} from 'firebase/firestore'
import { firestoreDb } from '../lib/firebase'
import type { StudentActivityLog, StudentChatLog } from '../types/auth'

function toIsoDate(value: unknown) {
  if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return value.toDate().toISOString()
  }
  if (typeof value === 'string') return value
  return new Date().toISOString()
}

export async function logStudentActivity(input: {
  studentId: string
  classId: string
  subject: string
  topic: string
  activityType: string
  score?: number | null
  timeSpent?: number | null
}) {
  if (!firestoreDb) return null

  const docRef = await addDoc(collection(firestoreDb, 'student_activity'), {
    studentId: input.studentId,
    classId: input.classId,
    subject: input.subject,
    topic: input.topic,
    activityType: input.activityType,
    score: input.score ?? null,
    timeSpent: input.timeSpent ?? null,
    createdAt: serverTimestamp(),
  })
  return docRef.id
}

export async function logStudentChat(input: {
  studentId: string
  classId: string
  question: string
  answer: string
  source: string
}) {
  if (!firestoreDb) return null

  const docRef = await addDoc(collection(firestoreDb, 'chat_history'), {
    studentId: input.studentId,
    classId: input.classId,
    question: input.question,
    answer: input.answer,
    source: input.source,
    createdAt: serverTimestamp(),
  })
  return docRef.id
}

function mergeById<T extends { id?: string; createdAt: string }>(rowsByClass: Map<string, T[]>) {
  return Array.from(rowsByClass.values())
    .flat()
    .filter((row, index, rows) => !row.id || rows.findIndex((candidate) => candidate.id === row.id) === index)
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
}

export function subscribeClassActivity(
  classId: string,
  callback: (rows: StudentActivityLog[]) => void,
  onError?: (message: string) => void
): Unsubscribe {
  return subscribeClassesActivity(classId ? [classId] : [], callback, onError)
}

export function subscribeClassesActivity(
  classIds: string[],
  callback: (rows: StudentActivityLog[]) => void,
  onError?: (message: string) => void
): Unsubscribe {
  const db = firestoreDb
  if (!db || classIds.length === 0) {
    callback([])
    return () => undefined
  }

  const rowsByClass = new Map<string, StudentActivityLog[]>()
  const unsubscribers = classIds.map((classId) => {
    const activityQuery = query(
      collection(db, 'student_activity'),
      where('classId', '==', classId),
      orderBy('createdAt', 'desc')
    )

    return onSnapshot(
      activityQuery,
      (snapshot) => {
        rowsByClass.set(
          classId,
          snapshot.docs.map((docSnap) => {
            const data = docSnap.data() as Record<string, unknown>
            return {
              id: docSnap.id,
              studentId: String(data.studentId ?? ''),
              classId: String(data.classId ?? classId),
              subject: String(data.subject ?? 'General'),
              topic: String(data.topic ?? 'Activity'),
              activityType: String(data.activityType ?? 'session'),
              score: typeof data.score === 'number' ? data.score : null,
              timeSpent: typeof data.timeSpent === 'number' ? data.timeSpent : null,
              createdAt: toIsoDate(data.createdAt),
            }
          })
        )
        callback(mergeById(rowsByClass as Map<string, any[]>))
      },
      (error) => onError?.(error.message)
    )
  })

  return () => unsubscribers.forEach((unsubscribe) => unsubscribe())
}

export function subscribeClassChatHistory(
  classId: string,
  callback: (rows: StudentChatLog[]) => void,
  onError?: (message: string) => void
): Unsubscribe {
  return subscribeClassesChatHistory(classId ? [classId] : [], callback, onError)
}

export function subscribeClassesChatHistory(
  classIds: string[],
  callback: (rows: StudentChatLog[]) => void,
  onError?: (message: string) => void
): Unsubscribe {
  const db = firestoreDb
  if (!db || classIds.length === 0) {
    callback([])
    return () => undefined
  }

  const rowsByClass = new Map<string, StudentChatLog[]>()
  const unsubscribers = classIds.map((classId) => {
    const chatQuery = query(
      collection(db, 'chat_history'),
      where('classId', '==', classId),
      orderBy('createdAt', 'desc')
    )

    return onSnapshot(
      chatQuery,
      (snapshot) => {
        rowsByClass.set(
          classId,
          snapshot.docs.map((docSnap) => {
            const data = docSnap.data() as Record<string, unknown>
            return {
              id: docSnap.id,
              studentId: String(data.studentId ?? ''),
              classId: String(data.classId ?? classId),
              question: String(data.question ?? ''),
              answer: String(data.answer ?? ''),
              source: String(data.source ?? 'api'),
              createdAt: toIsoDate(data.createdAt),
            }
          })
        )
        callback(mergeById(rowsByClass as Map<string, any[]>))
      },
      (error) => onError?.(error.message)
    )
  })

  return () => unsubscribers.forEach((unsubscribe) => unsubscribe())
}

export function subscribeStudentChatHistory(
  studentId: string,
  callback: (rows: StudentChatLog[]) => void,
  onError?: (message: string) => void
): Unsubscribe {
  if (!firestoreDb || !studentId) {
    callback([])
    return () => undefined
  }

  const chatQuery = query(
    collection(firestoreDb, 'chat_history'),
    where('studentId', '==', studentId),
    orderBy('createdAt', 'desc')
  )

  return onSnapshot(
    chatQuery,
    (snapshot) => {
      callback(
        snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Record<string, unknown>
          return {
            id: docSnap.id,
            studentId: String(data.studentId ?? studentId),
            classId: String(data.classId ?? ''),
            question: String(data.question ?? ''),
            answer: String(data.answer ?? ''),
            source: String(data.source ?? 'api'),
            createdAt: toIsoDate(data.createdAt),
          }
        })
      )
    },
    (error) => onError?.(error.message)
  )
}
