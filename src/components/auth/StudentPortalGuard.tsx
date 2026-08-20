import { type ReactNode } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useOnboarding } from '../../hooks/useOnboarding'
import { Lock } from '../ui/icons'

export function StudentPortalGuard({ children }: { children: ReactNode }) {
  const { firebaseUid, firestoreUser, user, loading } = useAuth()
  const { state } = useOnboarding()

  if (loading) {
    return (
      <main className="premium-lock-screen">
        <p>Loading student session...</p>
      </main>
    )
  }

  // Allow access if user is authenticated via Firebase Auth
  // Don't require Firestore document for basic access
  if (!firebaseUid) {
    return (
      <main className="premium-lock-screen">
        <p>Please sign in to access the student portal.</p>
      </main>
    )
  }

  const role = firestoreUser?.role ?? user?.role ?? state.selectedRole ?? 'student'
  if (role === 'teacher') {
    return (
      <main className="premium-lock-screen" role="alert">
        <div className="premium-lock-card">
          <Lock className="premium-lock-icon" />
          <h1>Student Access Only</h1>
          <p>Teacher accounts must use the teacher portal.</p>
        </div>
      </main>
    )
  }

  return <>{children}</>
}
