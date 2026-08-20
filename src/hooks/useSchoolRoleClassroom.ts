import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getTeacherByEmail, getStudentsForTeacher } from '../services/schoolRoleService'
import type { PremiumUserRecord } from '../types/auth'

/**
 * Hook for teacher classroom using strict role-based filtering
 * Filters students by class + section + campus (all must match)
 * Returns data in format compatible with existing TeacherDashboard components
 */
export interface SchoolRoleStudent {
  id: string
  email: string
  class: string
  section: string
  campus: string
  activityCount: number
  chatCount: number
}

export function useSchoolRoleClassroom() {
  const { email, role, schoolClass } = useAuth()
  const [teacher, setTeacher] = useState<PremiumUserRecord | null>(null)
  const [students, setStudents] = useState<SchoolRoleStudent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!email || role !== 'teacher') {
      setTeacher(null)
      setStudents([])
      setLoading(false)
      setError('')
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')

    // Fetch teacher record
    getTeacherByEmail(email)
      .then((teacherRecord) => {
        if (cancelled) return
        if (!teacherRecord) {
          setError('Teacher profile not found in premium_users collection')
          setTeacher(null)
          setStudents([])
          setLoading(false)
          return
        }
        setTeacher(teacherRecord)

        // Fetch students matching teacher's class + section + campus
        return getStudentsForTeacher(
          teacherRecord.class ?? '',
          teacherRecord.section ?? '',
          teacherRecord.campus ?? ''
        )
      })
      .then((studentRecords) => {
        if (cancelled) return
        // Convert PremiumUserRecord to SchoolRoleStudent format
        const formattedStudents = (studentRecords || []).map((student) => ({
          id: student.id || student.email || '',
          email: student.email || '',
          class: student.class || '',
          section: student.section || '',
          campus: student.campus || '',
          activityCount: 0, // Will be populated from activity logs if needed
          chatCount: 0, // Will be populated from chat logs if needed
        }))
        setStudents(formattedStudents)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Failed to load classroom data')
      })
      .finally(() => {
        if (cancelled) return
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [email, role])

  return {
    teacher,
    students,
    loading,
    error,
    studentCount: students.length,
    activities: [], // Placeholder for compatibility
    chatLogs: [], // Placeholder for compatibility
    classId: teacher?.class || schoolClass,
    classIds: teacher?.class ? [teacher.class] : [],
  }
}
