import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getStudentsByClassIds } from '../services/firestoreUserService'
import {
  subscribeClassesActivity,
  subscribeClassesChatHistory,
} from '../services/firestoreActivityService'
import type { FirestoreUser, StudentActivityLog, StudentChatLog } from '../types/auth'

export interface ClassroomStudent extends FirestoreUser {
  activityCount: number
  chatCount: number
  latestActivity?: StudentActivityLog
  latestChat?: StudentChatLog
}

export function useTeacherClassroom() {
  const { role, classIds } = useAuth()
  const [students, setStudents] = useState<FirestoreUser[]>([])
  const [activities, setActivities] = useState<StudentActivityLog[]>([])
  const [chatLogs, setChatLogs] = useState<StudentChatLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const activeClassIds = useMemo(() => (role === 'teacher' || role === 'admin' ? (classIds ?? []) : []), [classIds, role])

  useEffect(() => {
    if (activeClassIds.length === 0) {
      setStudents([])
      setActivities([])
      setChatLogs([])
      setLoading(false)
      return undefined
    }

    let cancelled = false
    setLoading(true)
    setError('')

    void getStudentsByClassIds(activeClassIds ?? [])
      .then((rows) => {
        if (!cancelled) setStudents(rows)
      })
      .catch((fetchError: unknown) => {
        if (!cancelled) {
          setError(fetchError instanceof Error ? fetchError.message : 'Unable to load class students.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    const unsubscribeActivity = subscribeClassesActivity(
      activeClassIds,
      (rows) => {
        if (!cancelled) setActivities(rows)
      },
      (message) => {
        if (!cancelled) setError(message)
      }
    )

    const unsubscribeChat = subscribeClassesChatHistory(
      activeClassIds,
      (rows) => {
        if (!cancelled) setChatLogs(rows)
      },
      (message) => {
        if (!cancelled) setError(message)
      }
    )

    return () => {
      cancelled = true
      unsubscribeActivity()
      unsubscribeChat()
    }
  }, [activeClassIds])

  const classroomStudents = useMemo<ClassroomStudent[]>(() => {
    return students.map((student) => {
      const studentActivities = activities.filter((row) => row.studentId === student.id)
      const studentChats = chatLogs.filter((row) => row.studentId === student.id)
      return {
        ...student,
        activityCount: studentActivities.length,
        chatCount: studentChats.length,
        latestActivity: studentActivities[0],
        latestChat: studentChats[0],
      }
    })
  }, [activities, chatLogs, students])

  return {
    classId: activeClassIds[0] ?? null,
    classIds: activeClassIds,
    students: classroomStudents,
    activities,
    chatLogs,
    loading,
    error,
    studentCount: classroomStudents.length,
  }
}
