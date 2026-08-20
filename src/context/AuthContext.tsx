import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  createGuestSession,
  emptyAuthSession,
  loginWithEmailPassword,
  logoutFirebase,
  signUpWithEmailPassword,
  verifyInstitution,
  createUsername,
  saveParentEmail,
  watchFirebaseSession,
} from '../services/authService'
import type { AuthSessionState, AppRole, VerificationInput, UsernameCreationInput } from '../types/auth'

interface AuthContextValue extends AuthSessionState {
  loading: boolean
  error: string
  login: (email: string, password: string) => Promise<AuthSessionState>
  signUp: (email: string, password: string, role: AppRole) => Promise<AuthSessionState>
  continueAsGuest: () => AuthSessionState
  verifyInstitutionCredentials: (input: VerificationInput) => Promise<AuthSessionState>
  createUserProfile: (input: UsernameCreationInput) => Promise<AuthSessionState>
  saveParentEmail: (parentEmail: string) => Promise<AuthSessionState>
  logout: () => Promise<void>
  clearError: () => void
  // Premium/school feature stubs (currently unused but referenced)
  isPremium?: boolean
  pendingPremiumVerification?: boolean
  premiumRecord?: any
  verifyPremiumAccess?: (input: any) => Promise<AuthSessionState>
  schoolClass?: any
  classIds?: string[]
  user?: any
  classId?: string
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSessionState>(emptyAuthSession)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const unsubscribe = watchFirebaseSession(
      (nextSession) => {
        setSession((current) => (current.isGuest && !nextSession.firebaseUid ? current : nextSession))
        setLoading(false)
      },
      (message) => setError(message)
    )
    return unsubscribe
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true)
    setError('')
    try {
      const nextSession = await loginWithEmailPassword(email, password)
      setSession(nextSession)
      return nextSession
    } catch (loginError) {
      const message = loginError instanceof Error ? loginError.message : 'Login failed.'
      setError(message)
      throw loginError
    } finally {
      setLoading(false)
    }
  }, [])

  const signUp = useCallback(async (email: string, password: string, role: AppRole) => {
    setLoading(true)
    setError('')
    try {
      const nextSession = await signUpWithEmailPassword(email, password, role)
      setSession(nextSession)
      return nextSession
    } catch (signUpError) {
      const message = signUpError instanceof Error ? signUpError.message : 'Sign up failed.'
      setError(message)
      throw signUpError
    } finally {
      setLoading(false)
    }
  }, [])

  const continueAsGuest = useCallback(() => {
    const nextSession = createGuestSession()
    setSession(nextSession)
    setLoading(false)
    setError('')
    return nextSession
  }, [])

  const verifyInstitutionCredentials = useCallback(async (input: VerificationInput) => {
    setLoading(true)
    setError('')
    try {
      const nextSession = await verifyInstitution(input)
      setSession(nextSession)
      return nextSession
    } catch (verificationError) {
      const message = verificationError instanceof Error ? verificationError.message : 'Verification failed.'
      setError(message)
      throw verificationError
    } finally {
      setLoading(false)
    }
  }, [])

  const createUserProfile = useCallback(async (input: UsernameCreationInput) => {
    setLoading(true)
    setError('')
    try {
      const nextSession = await createUsername(input)
      setSession(nextSession)
      return nextSession
    } catch (usernameError) {
      const message = usernameError instanceof Error ? usernameError.message : 'Username creation failed.'
      setError(message)
      throw usernameError
    } finally {
      setLoading(false)
    }
  }, [])

  const saveParentEmailHandler = useCallback(async (parentEmail: string) => {
    setLoading(true)
    setError('')
    try {
      const nextSession = await saveParentEmail(parentEmail)
      setSession(nextSession)
      return nextSession
    } catch (parentEmailError) {
      const message = parentEmailError instanceof Error ? parentEmailError.message : 'Failed to save parent email.'
      setError(message)
      throw parentEmailError
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    setLoading(true)
    await logoutFirebase()
    setSession(emptyAuthSession)
    setLoading(false)
  }, [])

  const clearError = useCallback(() => setError(''), [])

  const value = useMemo<AuthContextValue>(() => ({
    ...session,
    loading,
    error,
    login,
    signUp,
    continueAsGuest,
    verifyInstitutionCredentials,
    createUserProfile,
    saveParentEmail: saveParentEmailHandler,
    logout,
    clearError,
    // Premium/school feature stubs
    isPremium: false,
    pendingPremiumVerification: false,
    premiumRecord: null,
    verifyPremiumAccess: async () => session,
    schoolClass: null,
    classIds: [],
    user: session.firebaseUid ? {
      uid: session.firebaseUid,
      email: session.email,
      ...session.userProfile,
      ...session.firestoreUser,
    } : null,
    classId: session.firestoreUser?.classId,
  }), [clearError, continueAsGuest, error, loading, login, logout, session, signUp, verifyInstitutionCredentials, createUserProfile, saveParentEmailHandler])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

