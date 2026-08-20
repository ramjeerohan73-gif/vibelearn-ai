import type { AuthSessionState, SchoolRole } from '../types/auth'

export function canAccessAsRole(session: AuthSessionState, requestedRole: SchoolRole): boolean {
  if (!session.firebaseUid || !session.firestoreUser) return false
  return session.firestoreUser.role === requestedRole
}

export function getPostLoginRole(session: AuthSessionState): SchoolRole | null {
  const role = session.firestoreUser?.role
  return role === 'teacher' || role === 'student' ? role : null
}

export function isProvisionedSchoolUser(session: AuthSessionState): boolean {
  return Boolean(session.firestoreUser?.role && session.firestoreUser.classId)
}
