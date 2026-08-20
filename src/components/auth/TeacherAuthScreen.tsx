import { FormEvent, useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useOnboarding } from '../../hooks/useOnboarding'
import { StepShell } from '../layout/StepShell'
import { GlassButton } from '../ui/GlassButton'
import { GlassInput } from '../ui/GlassInput'
import { ArrowLeft, Lock, LogIn, Mail, Shield } from '../../components/ui/icons'
import { UserPlus } from 'lucide-react'

type AuthMode = 'login' | 'signup'
type Step = 'verification' | 'auth'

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

export function TeacherAuthScreen() {
  const { dispatch } = useOnboarding()
  const { login, signUp, loading, error: authError } = useAuth()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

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
        : await signUp(cleanEmail, password, 'teacher')

      // Always go to verification after login/signup
      // User must verify institution credentials to access premium features
      dispatch({ type: 'GO_TO_TEACHER_VERIFICATION' })
    } catch (loginError) {
      setError(getLoginMessage(loginError instanceof Error ? loginError.message : 'Authentication failed.'))
    }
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
          <div className="mb-6 flex items-center gap-3 rounded-xl border bg-purple-50 px-4 py-3 border-purple-200">
            <span className="text-2xl">👨‍🏫</span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Teacher Path</p>
              <p className="font-bold text-purple-700">Teacher Access</p>
            </div>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-2">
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
          </div>

          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30">
              {mode === 'signup' ? <UserPlus className="h-6 w-6" /> : <LogIn className="h-6 w-6" />}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {mode === 'signup' ? 'Create Teacher Account' : 'Teacher Login'}
              </h2>
              <p className="text-sm text-slate-600">
                {mode === 'signup' ? 'Sign up to start teaching' : 'Sign in to continue teaching'}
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

          <p className="mt-5 text-xs leading-relaxed text-slate-500">
            Teacher accounts require institution verification. Contact your administrator if you need access.
          </p>
        </div>
      </motion.div>
    </StepShell>
  )
}
