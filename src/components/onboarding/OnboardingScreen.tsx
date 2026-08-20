import { AnimatePresence, motion } from 'framer-motion'
import { FormEvent, useRef, useState } from 'react'
import { ROLE_LABELS } from '../../data/roleCards'
import { useOnboarding } from '../../hooks/useOnboarding'
import { generateSmartUsername } from '../../services/mockAiService.js'
import { StepShell } from '../layout/StepShell'
import { GlassButton } from '../ui/GlassButton'
import { GlassInput } from '../ui/GlassInput'
import { GlassSelect } from '../ui/GlassSelect'
import { Sparkles, UserRound, Wand2 } from '../ui/icons'

const AGE_OPTIONS = Array.from({ length: 11 }, (_, index) => {
  const age = 8 + index
  return { value: String(age), label: `${age} years` }
})

const TYPE_OPTIONS = [
  { value: 'Gaming', label: 'Gaming' },
  { value: 'Sci-Fi', label: 'Sci-Fi' },
  { value: 'Anime', label: 'Anime' },
  { value: 'Historical', label: 'Historical' },
]

const GENDER_OPTIONS = [
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Nonbinary', label: 'Nonbinary' },
]

export function OnboardingScreen() {
  const { state, dispatch } = useOnboarding()
  const [username, setUsername] = useState(state.guestProfile.username)
  const [parentEmail, setParentEmail] = useState(state.guestProfile.parentEmail ?? '')
  const [showAIGenerator, setShowAIGenerator] = useState(false)
  const [age, setAge] = useState('')
  const [characterType, setCharacterType] = useState('')
  const [gender, setGender] = useState('')
  const [error, setError] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const typewriterRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const runTypewriter = (target: string) => {
    if (typewriterRef.current) clearInterval(typewriterRef.current)
    setIsTyping(true)
    setUsername('')
    let i = 0
    typewriterRef.current = setInterval(() => {
      setUsername(target.slice(0, i + 1))
      i += 1
      if (i >= target.length) {
        if (typewriterRef.current) clearInterval(typewriterRef.current)
        setIsTyping(false)
        dispatch({
          type: 'UPDATE_GUEST_PROFILE',
          username: target,
        })
      }
    }, 35)
  }

  const handleSmartUsernameSubmit = () => {
    if (!age || !characterType || !gender) {
      setError('Please complete age, character type, and gender for AI username generation.')
      return
    }
    setError('')
    const result = generateSmartUsername(Number(age), characterType, gender)
    runTypewriter(result.username)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!username.trim()) {
      setError('Please enter a username.')
      return
    }
    if (!parentEmail.trim()) {
      setError("Enter parent's email address.")
      return
    }
    setError('')
    dispatch({
      type: 'UPDATE_GUEST_PROFILE',
      username: username.trim(),
    })
    dispatch({ type: 'COMPLETE_ONBOARDING' })
  }

  return (
    <StepShell
      maxWidth="2xl"
      title="Smart Student Onboarding"
      subtitle={
        state.selectedRole
          ? `Craft your identity as ${ROLE_LABELS[state.selectedRole]}`
          : 'Create your personalized learner profile'
      }
    >
      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="glass-panel mx-auto max-w-xl space-y-6 p-6 sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <GlassInput
            label="Username"
            placeholder="Your vibe name..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isTyping}
            icon={UserRound}
          />
          <GlassButton type="button" variant="secondary" onClick={() => setShowAIGenerator(true)}>
            <span className="flex items-center justify-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-500" />
              Generate
            </span>
          </GlassButton>
        </div>

        <GlassInput
          label="Parent Email"
          type="email"
          placeholder="parent@example.com"
          value={parentEmail}
          onChange={(e) => setParentEmail(e.target.value)}
          icon={UserRound}
        />

        <AnimatePresence>
          {showAIGenerator && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="space-y-5 border-t border-slate-200/80 pt-6">
                <GlassSelect
                  label="Age"
                  value={age}
                  onChange={setAge}
                  options={AGE_OPTIONS}
                  placeholder="Choose age"
                />
                <GlassSelect
                  label="Character Type Preference"
                  value={characterType}
                  onChange={setCharacterType}
                  options={TYPE_OPTIONS}
                  placeholder="Gaming, Sci-Fi, Anime..."
                />
                <GlassSelect
                  label="Gender"
                  value={gender}
                  onChange={setGender}
                  options={GENDER_OPTIONS}
                  placeholder="Choose gender"
                />
                <GlassButton type="button" variant="primary" fullWidth onClick={handleSmartUsernameSubmit}>
                  Generate Username with AI
                </GlassButton>
                <p className="flex items-center gap-2 text-xs text-slate-500">
                  <Wand2 className="h-3.5 w-3.5" />
                  The mock service returns a structured payload ready for Gemini wiring.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <p className="text-sm font-medium text-red-500" role="alert">
            {error}
          </p>
        )}

        <GlassButton type="submit" variant="primary" fullWidth>
          Enter Dashboard
        </GlassButton>
      </motion.form>
    </StepShell>
  )
}
