import { FormEvent, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useOnboarding } from '../../hooks/useOnboarding'
import { StepShell } from '../layout/StepShell'
import { GlassButton } from '../ui/GlassButton'
import { GlassInput } from '../ui/GlassInput'
import { ArrowLeft, Lock, LogIn, Mail } from '../../components/ui/icons'
import { UserPlus } from 'lucide-react'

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

export function StudentAuthScreen() {
  const { dispatch } = useOnboarding()
  const { login, signUp, continueAsGuest, loading, error: authError, clearError } = useAuth()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => clearError, [clearError])

  const submitAuth = async (event: FormEvent) => {
    event.preventDefault()
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !password) {
      setError('Please enter your email and password.')
      return
    }

    setError('')
    try {
      const session = mode === 'login'
        ? await login(cleanEmail, password)
        : await signUp(cleanEmail, password, 'student')

      console.log('StudentAuthScreen: Auth successful, session:', session)
      console.log('StudentAuthScreen: needsUsername:', session.needsUsername)
      console.log('StudentAuthScreen: userProfile:', session.userProfile)
      
      // Go to parent email screen after successful auth
      dispatch({ type: 'GO_TO_PARENT_EMAIL' })
    } catch (loginError) {
      setError(getLoginMessage(loginError instanceof Error ? loginError.message : 'Authentication failed.'))
    }
  }

  const startGuest = () => {
    continueAsGuest()
    dispatch({ type: 'GO_TO_USERNAME_CREATION' })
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
          onClick={() => dispatch({ type: 'GO_TO_ENTRY' })}
          className="mb-6 !px-0"
        >
          <span className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Entry
          </span>
        </GlassButton>

        <div className="glass-panel p-8">
          <div className="mb-6 flex items-center gap-3 rounded-xl border bg-blue-50 px-4 py-3 border-blue-200">
            <span className="text-2xl">🎓</span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Student Path</p>
              <p className="font-bold text-blue-700">Student Access</p>
            </div>
          </div>

          <div className="mb-5 grid grid-cols-3 gap-2">
            <button 
              type="button" 
              className={`rounded-xl px-3 py-2 text-sm font-bold ${mode === 'login' ? 'bg-slate-950 text-white' : 'bg-white/70 text-slate-700'}`} 
              onClick={() => setMode('login')}
            >
              Login
            </button>
            <button 
              type="button" 
              className={`rounded-xl px-3 py-2 text-sm font-bold ${mode === 'signup' ? 'bg-slate-950 text-white' : 'bg-white/70 text-slate-700'}`} 
              onClick={() => setMode('signup')}
            >
              Sign Up
            </button>
            <button 
              type="button" 
              className="rounded-xl bg-white/70 px-3 py-2 text-sm font-bold text-slate-700" 
              onClick={startGuest}
            >
              Guest
            </button>
          </div>

          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-500/30">
              {mode === 'signup' ? <UserPlus className="h-6 w-6" /> : <LogIn className="h-6 w-6" />}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {mode === 'signup' ? 'Create Student Account' : 'Student Login'}
              </h2>
              <p className="text-sm text-slate-600">
                {mode === 'signup' ? 'Sign up to start learning' : 'Sign in to continue learning'}
              </p>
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

          {mode === 'login' && (
            <p className="mt-5 text-xs leading-relaxed text-slate-500">
              New to VibeLearn? Sign up to create your account. Guest access provides limited features.
            </p>
          )}
        </div>
      </motion.div>
    </StepShell>
  )
}
