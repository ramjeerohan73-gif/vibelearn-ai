import { FormEvent, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getRoleCard, ROLE_LABELS } from '../../data/roleCards'
import { useAuth } from '../../context/AuthContext'
import { useOnboarding } from '../../hooks/useOnboarding'
import { ACCENT_STYLES } from '../../theme/accentStyles'
import { StepShell } from '../layout/StepShell'
import { GlassButton } from '../ui/GlassButton'
import { GlassInput } from '../ui/GlassInput'
import { ArrowLeft, Lock, LogIn, Mail, Shield } from '../ui/icons'

type AuthMode = 'login' | 'signup'

function getLoginMessage(error: string) {
  if (/auth\/invalid-credential|auth\/wrong-password|auth\/user-not-found/i.test(error)) {
    return 'Email or password is incorrect.'
  }
  if (/auth\/email-already-in-use/i.test(error)) {
    return 'An account already exists for this email. Please log in instead.'
  }
  if (/auth\/weak-password/i.test(error)) {
    return 'Please use a password with at least 6 characters.'
  }
  if (/auth\/too-many-requests/i.test(error)) {
    return 'Too many attempts. Please wait and try again.'
  }
  return error || 'Authentication failed. Please try again.'
}

export function AuthScreen() {
  const { state, dispatch } = useOnboarding()
  const { login, signUp, continueAsGuest, loading, error: authError, clearError } = useAuth()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const roleCard = getRoleCard(state.selectedRole)
  const accent = roleCard ? ACCENT_STYLES[roleCard.accent] : ACCENT_STYLES.blue
  const isStudentPath = state.selectedRole === 'student'

  useEffect(() => clearError, [clearError])

  const resolveDashboard = (_sessionEmail: string, _selectedRole: 'student' | 'teacher', _accessMode: 'full' | 'limited', _isGuest = false) => {
    dispatch({ type: 'AUTH_SESSION_RESOLVED' })
  }

  const submitAuth = async (event: FormEvent) => {
    event.preventDefault()
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !password) {
      setError('Please enter your email and password.')
      return
    }

    setError('')
    try {
      // Try backend login first for institution users
      try {
        const { backendLogin } = await import('../../services/backendAuthService')
        const backendResponse = await backendLogin(cleanEmail, password, state.selectedRole as 'student' | 'teacher' | null)
        
        if (backendResponse.success) {
          // Backend login successful
          if (backendResponse.data.needsSecondVerification) {
            // Redirect to institution verification page
            window.history.pushState({}, '', '/institution-verification')
            window.dispatchEvent(new PopStateEvent('popstate'))
            // Store credentials for verification
            sessionStorage.setItem('pending_verification_email', cleanEmail)
            sessionStorage.setItem('pending_verification_password', password)
            sessionStorage.setItem('pending_verification_role', state.selectedRole ?? 'student')
            return
          }
          
          // Direct login successful (premium user)
          resolveDashboard(backendResponse.data.user.email, state.selectedRole as 'student' | 'teacher', 'full')
          return
        }
      } catch (backendError) {
        // Backend login failed, fall back to Firebase
        console.log('Backend login failed, trying Firebase:', backendError)
      }

      // Fallback to Firebase authentication
      const session = mode === 'login' ? await login(cleanEmail, password) : await signUp(cleanEmail, password, state.selectedRole as 'student' | 'teacher' | 'premium_student' | 'admin')
      if (session.pendingPremiumVerification) {
        window.history.pushState({}, '', '/premium-verification')
        window.dispatchEvent(new PopStateEvent('popstate'))
        return
      }
      const resolvedRole = session.role === 'teacher' ? 'teacher' : 'student'

      if (state.selectedRole === 'student' && resolvedRole === 'teacher') {
        setError('This account is registered as a teacher. Please use the teacher portal.')
        return
      }

      if (state.selectedRole === 'teacher' && resolvedRole !== 'teacher') {
        setError('Only authorized teacher accounts can sign in through this path.')
        return
      }

      // Go to parent email screen after successful auth for students
      if (resolvedRole === 'student') {
        dispatch({ type: 'GO_TO_PARENT_EMAIL' })
      } else {
        dispatch({ type: 'GO_TO_USERNAME_CREATION' })
      }
    } catch (loginError) {
      setError(getLoginMessage(loginError instanceof Error ? loginError.message : 'Authentication failed.'))
    }
  }

  const startGuest = () => {
    if (!isStudentPath) return
    continueAsGuest()
    dispatch({ type: 'CONTINUE_AS_GUEST' })
  }

  return (
    <StepShell maxWidth="md" centerTitle={false}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto w-full max-w-md"
      >
        <GlassButton
          variant="ghost"
          onClick={() => dispatch({ type: 'GO_TO_GATEWAY' })}
          className="mb-6 !px-0"
        >
          <span className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Options
          </span>
        </GlassButton>

        <div className="glass-panel p-8">
          {roleCard && state.selectedRole && (
            <div className={`mb-6 flex items-center gap-3 rounded-xl border bg-white/60 px-4 py-3 ${accent.border}`}>
              <span className="text-2xl">{roleCard.emoji}</span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Selected path</p>
                <p className={`font-bold ${accent.text}`}>{ROLE_LABELS[state.selectedRole]}</p>
              </div>
            </div>
          )}

          {isStudentPath && (
            <div className="mb-5 grid grid-cols-3 gap-2">
              <button type="button" className={`rounded-xl px-3 py-2 text-sm font-bold ${mode === 'login' ? 'bg-slate-950 text-white' : 'bg-white/70 text-slate-700'}`} onClick={() => setMode('login')}>
                Login
              </button>
              <button type="button" className={`rounded-xl px-3 py-2 text-sm font-bold ${mode === 'signup' ? 'bg-slate-950 text-white' : 'bg-white/70 text-slate-700'}`} onClick={() => setMode('signup')}>
                Sign Up
              </button>
              <button type="button" className="rounded-xl bg-white/70 px-3 py-2 text-sm font-bold text-slate-700" onClick={startGuest}>
                Guest
              </button>
            </div>
          )}

          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{mode === 'signup' ? 'Create Student Account' : 'School Sign In'}</h2>
              <p className="text-sm text-slate-600">Firebase verifies identity. Managed access controls premium roles.</p>
            </div>
          </div>

          <form onSubmit={submitAuth} className="space-y-5">
            <GlassInput
              label="Email"
              type="email"
              placeholder="you@school.edu"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              icon={Mail}
              autoComplete="email"
            />
            <GlassInput
              label="Password"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              icon={Lock}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />

            {(error || authError) && (
              <p className="text-sm font-medium text-red-500" role="alert">
                {error || getLoginMessage(authError)}
              </p>
            )}

            <GlassButton type="submit" variant="primary" fullWidth disabled={loading}>
              <span className="flex items-center justify-center gap-2">
                <LogIn className="h-4 w-4" />
                {loading ? 'Please wait...' : mode === 'signup' ? 'Sign Up' : 'Login'}
              </span>
            </GlassButton>
          </form>

          <p className="mt-5 text-xs leading-relaxed text-slate-500">
            New accounts start with limited access. Premium access is granted only when the email exists in the managed student database.
          </p>
        </div>
      </motion.div>
    </StepShell>
  )
}
