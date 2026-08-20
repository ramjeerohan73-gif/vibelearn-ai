import { supabase } from '../lib/supabase'
import type { SchoolUser } from '../types/auth'

const db = supabase as any

interface TeacherAssignmentMatch {
  class_name: string
  campus: string
}

export async function getUserByFirebaseUid(firebaseUid: string): Promise<SchoolUser | null> {
  if (!db) return null
  const { data, error } = await db
    .from('users')
    .select('id,firebase_uid,email,role,school_id,campus_id,class_id,school_name,campus,class_name,created_at')
    .eq('firebase_uid', firebaseUid)
    .maybeSingle()

  if (error) throw error
  return data as SchoolUser | null
}

export async function getMatchedStudentsForTeacher(teacherId: string) {
  if (!db) return []
  const { data, error } = await db
    .from('teacher_assignments')
    .select('class_name,campus')
    .eq('teacher_id', teacherId)

  if (error) throw error
  const assignments = (data ?? []) as TeacherAssignmentMatch[]
  if (!assignments.length) return []

  const filters = assignments
    .map((assignment) => `and(class_name.eq.${assignment.class_name},campus.eq.${assignment.campus})`)
    .join(',')
  const { data: students, error: studentError } = await db
    .from('users')
    .select('id,email,role,school_name,campus,class_name,created_at')
    .eq('role', 'student')
    .or(filters)

  if (studentError) throw studentError
  return students ?? []
}

export async function getStudentActivity(studentId: string) {
  if (!db) return []
  const { data, error } = await db
    .from('student_activity')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}
