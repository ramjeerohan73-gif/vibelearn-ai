import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import {
  initialOnboardingState,
  type OnboardingAction,
  type OnboardingState,
} from '../types/onboarding'
import { clearSession, loadSession, saveSession } from '../utils/sessionStorage'
import { onboardingReducer } from './onboardingReducer'

interface OnboardingContextValue {
  state: OnboardingState
  dispatch: React.Dispatch<OnboardingAction>
  selectRoleAndAuth: (role: OnboardingState['selectedRole']) => void
  resetApp: () => void
}

export const OnboardingContext = createContext<OnboardingContextValue | null>(
  null
)

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(onboardingReducer, initialOnboardingState)

  useEffect(() => {
    const savedSession = loadSession()
    if (savedSession) {
      dispatch({ type: 'HYDRATE', payload: savedSession })
    }
  }, [])

  useEffect(() => {
    if (state.currentStep === 'DASHBOARD') {
      saveSession(state)
    }
  }, [state])

  const selectRoleAndAuth = useCallback(
    (role: OnboardingState['selectedRole']) => {
      if (!role) return
      dispatch({ type: 'SELECT_ROLE', role })
      dispatch({ type: 'GO_TO_AUTH' })
    },
    []
  )

  const resetApp = useCallback(() => {
    clearSession()
    localStorage.removeItem('vibelearn_student_dashboard_theme')
    localStorage.removeItem('vibelearn_student_dashboard_mode')
    dispatch({ type: 'RESET' })
  }, [])

  const value = useMemo(
    () => ({ state, dispatch, selectRoleAndAuth, resetApp }),
    [state, selectRoleAndAuth, resetApp]
  )

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  )
}
