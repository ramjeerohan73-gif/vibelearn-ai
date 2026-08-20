import { FormEvent, useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useOnboarding } from '../../hooks/useOnboarding'
import { StepShell } from '../layout/StepShell'
import { GlassButton } from '../ui/GlassButton'
import { GlassInput } from '../ui/GlassInput'
import { ArrowLeft, User, Sparkles } from '../ui/icons'

export function UsernameCreationScreen() {
  const { dispatch } = useOnboarding()
  const { createUserProfile, loading, error: authError } = useAuth()
  const [username, setUsername] = useState('')
  const [interest, setInterest] = useState('')
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('other')
  const [error, setError] = useState('')
  const [isAiGenerating, setIsAiGenerating] = useState(false)

  const generateAiUsername = () => {
    setIsAiGenerating(true)
    // Simple AI username generation based on interest
    const prefixes = ['Smart', 'Bright', 'Quick', 'Clever', 'Wise', 'Brainy', 'Sharp', 'Eager']
    const suffixes = ['Learner', 'Scholar', 'Student', 'Mind', 'Thinker', 'Explorer', 'Discoverer', 'Master']
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)]
    const randomSuffix = suffixes[Math.floor(Math.random() * suffixes.length)]
    const generatedUsername = `${randomPrefix}${randomSuffix}${Math.floor(Math.random() * 1000)}`
    
    setUsername(generatedUsername)
    setIsAiGenerating(false)
  }

  const submitUsername = async (event: FormEvent) => {
    event.preventDefault()
    if (!username || !interest) {
      setError('Please fill in all required fields.')
      return
    }

    setError('')
    try {
      await createUserProfile({
        username: username.trim(),
        interest: interest.trim(),
        gender,
      })
      
      dispatch({ type: 'GO_TO_DASHBOARD' })
    } catch (usernameError) {
      setError(usernameError instanceof Error ? usernameError.message : 'Username creation failed.')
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
          <div className="mb-6 flex items-center gap-3 rounded-xl border bg-green-50 px-4 py-3 border-green-200">
            <span className="text-2xl">✨</span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Profile Setup</p>
              <p className="font-bold text-green-700">Create Your Profile</p>
            </div>
          </div>

          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/30">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Create Your Username</h2>
              <p className="text-sm text-slate-600">Let others know who you are</p>
            </div>
          </div>

          <form onSubmit={submitUsername} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Username</label>
              <div className="flex gap-2">
                <GlassInput
                  label="Username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="flex-1"
                />
                <GlassButton
                  type="button"
                  variant="secondary"
                  onClick={generateAiUsername}
                  disabled={isAiGenerating}
                  className="px-4"
                >
                  <Sparkles className="h-4 w-4" />
                </GlassButton>
              </div>
              <button
                type="button"
                onClick={generateAiUsername}
                disabled={isAiGenerating}
                className="text-xs text-green-600 hover:text-green-700 disabled:text-slate-400"
              >
                {isAiGenerating ? 'Generating...' : 'AI Generate Username'}
              </button>
            </div>

            <GlassInput
              label="Interest"
              type="text"
              placeholder="What are you interested in? (e.g., Science, Math, Art)"
              value={interest}
              onChange={(event) => setInterest(event.target.value)}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Gender</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  className={`rounded-xl px-3 py-2 text-sm font-bold ${gender === 'male' ? 'bg-blue-600 text-white' : 'bg-white/70 text-slate-700'}`}
                  onClick={() => setGender('male')}
                >
                  Male
                </button>
                <button
                  type="button"
                  className={`rounded-xl px-3 py-2 text-sm font-bold ${gender === 'female' ? 'bg-pink-600 text-white' : 'bg-white/70 text-slate-700'}`}
                  onClick={() => setGender('female')}
                >
                  Female
                </button>
                <button
                  type="button"
                  className={`rounded-xl px-3 py-2 text-sm font-bold ${gender === 'other' ? 'bg-purple-600 text-white' : 'bg-white/70 text-slate-700'}`}
                  onClick={() => setGender('other')}
                >
                  Other
                </button>
              </div>
            </div>

            {(error || authError) && (
              <p className="text-sm font-medium text-red-500" role="alert">
                {error || authError}
              </p>
            )}

            <GlassButton type="submit" variant="primary" fullWidth disabled={loading}>
              <span className="flex items-center justify-center gap-2">
                <User className="h-4 w-4" />
                {loading ? 'Creating Profile...' : 'Create Profile & Continue'}
              </span>
            </GlassButton>
          </form>

          <p className="mt-5 text-xs leading-relaxed text-slate-500">
            Your username will be visible to other users in your class. You can change this later in settings.
          </p>
        </div>
      </motion.div>
    </StepShell>
  )
}
