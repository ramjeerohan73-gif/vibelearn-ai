import { useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useOnboarding } from '../../hooks/useOnboarding'
import type { UserRole } from '../../types/onboarding'

export function AuthSessionSync() {
  const { firebaseUid, email, accessMode, role, loading, pendingPremiumVerification, needsUsername, userProfile } = useAuth()
  const { state, dispatch } = useOnboarding()

  useEffect(() => {
    console.log('AuthSessionSync: Running', { firebaseUid, needsUsername, userProfile, currentStep: state.currentStep, loading })
    
    if (loading) return

    if (role === 'guest') {
      if (state.isAuthenticated && state.isGuest) return
      return
    }

    if (firebaseUid) {
      if (pendingPremiumVerification && window.location.pathname !== '/premium-verification') {
        window.history.replaceState({}, '', '/premium-verification')
        window.dispatchEvent(new PopStateEvent('popstate'))
        return
      }

      const resolvedRole = (role === 'teacher' ? 'teacher' : 'student') as Extract<UserRole, 'student' | 'teacher'>

      // Check if user has username in localStorage or profile
      const hasUsername = localStorage.getItem('vibelearn_username') || userProfile?.username
      console.log('AuthSessionSync: hasUsername', hasUsername, 'needsUsername', needsUsername)
      
      // If user doesn't have username, go to username creation (unless already there)
      if (!hasUsername && state.currentStep !== 'USERNAME_CREATION' && state.currentStep !== 'STUDENT_AUTH') {
        console.log('AuthSessionSync: No username found, dispatching GO_TO_USERNAME_CREATION')
        dispatch({ type: 'GO_TO_USERNAME_CREATION' })
        return
      }

      // Only resolve to dashboard if user has username
      if (hasUsername) {
        if (!state.isAuthenticated || state.email !== (email ?? '') || state.accessMode !== accessMode || state.selectedRole !== resolvedRole) {
          console.log('AuthSessionSync: Username exists, dispatching AUTH_SESSION_RESOLVED')
          dispatch({ type: 'AUTH_SESSION_RESOLVED' })
        }
      }
      return
    }

    if (state.isAuthenticated && !state.isGuest) {
      dispatch({ type: 'RESET' })
    }
  }, [accessMode, dispatch, email, firebaseUid, loading, needsUsername, pendingPremiumVerification, role, state.accessMode, state.currentStep, state.email, state.isAuthenticated, state.isGuest, state.selectedRole, userProfile])

  return null
}
