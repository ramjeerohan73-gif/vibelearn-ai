import { FormEvent, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useOnboarding } from '../../hooks/useOnboarding'
import { StepShell } from '../layout/StepShell'
import { GlassButton } from '../ui/GlassButton'
import { GlassInput } from '../ui/GlassInput'
import { ArrowLeft, Sparkles, User, Wand2, Mail } from 'lucide-react'

type Gender = 'male' | 'female' | 'other'
type Character = 'adventurous' | 'creative' | 'intellectual' | 'friendly' | 'mysterious' | 'playful'

const genderOptions: { value: Gender; label: string; emoji: string }[] = [
  { value: 'male', label: 'Male', emoji: '👨' },
  { value: 'female', label: 'Female', emoji: '👩' },
  { value: 'other', label: 'Other', emoji: '🧑' },
]

const characterOptions: { value: Character; label: string; emoji: string }[] = [
  { value: 'adventurous', label: 'Adventurous', emoji: '🚀' },
  { value: 'creative', label: 'Creative', emoji: '🎨' },
  { value: 'intellectual', label: 'Intellectual', emoji: '📚' },
  { value: 'friendly', label: 'Friendly', emoji: '😊' },
  { value: 'mysterious', label: 'Mysterious', emoji: '🌙' },
  { value: 'playful', label: 'Playful', emoji: '🎮' },
]

const generateAIUsername = (gender: Gender, character: Character): string => {
  const prefixes = {
    male: ['Shadow', 'Storm', 'Phoenix', 'Atlas', 'Orion', 'Titan', 'Nova', 'Zenith'],
    female: ['Luna', 'Aurora', 'Stella', 'Iris', 'Nova', 'Celeste', 'Willow', 'Sage'],
    other: ['Echo', 'Phoenix', 'Nova', 'Zenith', 'Atlas', 'Cosmos', 'Infinity', 'Quantum'],
  }

  const suffixes = {
    adventurous: ['Explorer', 'Voyager', 'Nomad', 'Seeker', 'Pioneer', 'Ranger', 'Scout'],
    creative: ['Artist', 'Dreamer', 'Muse', 'Creator', 'Visionary', 'Innovator', 'Designer'],
    intellectual: ['Scholar', 'Sage', 'Thinker', 'Philosopher', 'Genius', 'Master', 'Expert'],
    friendly: ['Friend', 'Buddy', 'Pal', 'Companion', 'Helper', 'Guide', 'Mentor'],
    mysterious: ['Shadow', 'Ghost', 'Phantom', 'Mystic', 'Enigma', 'Riddle', 'Secret'],
    playful: ['Gamer', 'Player', 'Champion', 'Hero', 'Legend', 'Star', 'Ace'],
  }

  const selectedPrefixes = prefixes[gender]
  const selectedSuffixes = suffixes[character]

  const prefix = selectedPrefixes[Math.floor(Math.random() * selectedPrefixes.length)]
  const suffix = selectedSuffixes[Math.floor(Math.random() * selectedSuffixes.length)]
  const number = Math.floor(Math.random() * 100)

  return `${prefix}${suffix}${number}`
}

export function UsernameSetupScreen() {
  const { dispatch } = useOnboarding()
  const [username, setUsername] = useState('')
  const [showAIOptions, setShowAIOptions] = useState(false)
  const [selectedGender, setSelectedGender] = useState<Gender | null>(null)
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null)
  const [generatedUsername, setGeneratedUsername] = useState('')
  const [error, setError] = useState('')
  const [parentEmail, setParentEmail] = useState('')

  // Load parent email from localStorage
  useEffect(() => {
    const savedParentEmail = localStorage.getItem('vibelearn_parent_email')
    if (savedParentEmail) {
      setParentEmail(savedParentEmail)
    }
  }, [])

  console.log('UsernameSetupScreen: Rendering')

  const validateUsername = (username: string): boolean => {
    // Must have at least 8 alphabets
    const alphabetCount = (username.match(/[a-zA-Z]/g) || []).length
    if (alphabetCount < 8) {
      setError('Username must contain at least 8 alphabets')
      return false
    }

    // Must have at least 1 number
    if (!/\d/.test(username)) {
      setError('Username must contain at least 1 number')
      return false
    }

    // Must have 1-2 special characters from @#$%^
    const specialCharCount = (username.match(/[@#$%^]/g) || []).length
    if (specialCharCount < 1 || specialCharCount > 2) {
      setError('Username must contain 1-2 special characters (@#$%^)')
      return false
    }

    setError('')
    return true
  }

  const handleManualSubmit = (event: FormEvent) => {
    event.preventDefault()
    const cleanUsername = username.trim()
    if (!cleanUsername) {
      setError('Please enter a username')
      return
    }

    if (!validateUsername(cleanUsername)) {
      return
    }

    // Store username and parent email
    localStorage.setItem('vibelearn_username', cleanUsername)
    if (parentEmail.trim()) {
      localStorage.setItem('vibelearn_parent_email', parentEmail.trim())
    }
    dispatch({ type: 'GO_TO_DASHBOARD' })
  }

  const handleAIGenerate = () => {
    if (selectedGender && selectedCharacter) {
      const aiUsername = generateAIUsername(selectedGender, selectedCharacter)
      setGeneratedUsername(aiUsername)
    }
  }

  const useGeneratedUsername = () => {
    if (generatedUsername) {
      localStorage.setItem('vibelearn_username', generatedUsername)
      if (parentEmail.trim()) {
        localStorage.setItem('vibelearn_parent_email', parentEmail.trim())
      }
      dispatch({ type: 'GO_TO_DASHBOARD' })
    }
  }

  const skipUsername = () => {
    const defaultUsername = 'Student' + Math.floor(Math.random() * 1000)
    localStorage.setItem('vibelearn_username', defaultUsername)
    if (parentEmail.trim()) {
      localStorage.setItem('vibelearn_parent_email', parentEmail.trim())
    }
    dispatch({ type: 'GO_TO_DASHBOARD' })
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
            Back
          </span>
        </GlassButton>

        <div className="glass-panel p-8">
          <div className="mb-6 flex items-center gap-3 rounded-xl border bg-purple-50 px-4 py-3 border-purple-200">
            <span className="text-2xl">👤</span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Setup</p>
              <p className="font-bold text-purple-700">Choose Your Username</p>
            </div>
          </div>

          {!showAIOptions ? (
            <>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Set Your Username
                  </h2>
                  <p className="text-sm text-slate-600">
                    Choose how you want to be addressed
                  </p>
                </div>
              </div>

              <form onSubmit={handleManualSubmit} className="space-y-5">
                <div className="space-y-2">
                  <GlassInput
                    label="Username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    icon={User}
                  />
                  {error && (
                    <p className="text-sm font-medium text-red-500" role="alert">
                      {error}
                    </p>
                  )}
                  <p className="text-xs text-slate-500">
                    Must contain: 8+ alphabets, 1+ number, 1-2 special chars (@#$%^)
                  </p>
                </div>

                <div className="space-y-2">
                  <GlassInput
                    label="Parent Email"
                    type="email"
                    placeholder="parent@example.com"
                    value={parentEmail}
                    onChange={(event) => setParentEmail(event.target.value)}
                    icon={Mail}
                    autoComplete="email"
                  />
                  <p className="text-xs text-slate-500">
                    Add your parent's email to receive important academic updates
                  </p>
                </div>

                <GlassButton
                  type="button"
                  variant="secondary"
                  fullWidth
                  onClick={() => setShowAIOptions(true)}
                  className="!bg-gradient-to-r !from-purple-500 !to-pink-500 !text-white !border-0"
                >
                  <span className="flex items-center justify-center gap-2">
                    <Wand2 className="h-4 w-4" />
                    Generate with AI
                  </span>
                </GlassButton>

                <GlassButton type="submit" variant="primary" fullWidth>
                  <span className="flex items-center justify-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Continue
                  </span>
                </GlassButton>
              </form>
            </>
          ) : (
            <>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30">
                  <Wand2 className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    AI Username Generator
                  </h2>
                  <p className="text-sm text-slate-600">
                    Let AI create a unique username for you
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="mb-3 block text-sm font-medium text-slate-700">
                    Select Your Gender
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {genderOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`rounded-xl border-2 p-3 text-center transition-all ${
                          selectedGender === option.value
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-slate-200 bg-white hover:border-purple-300'
                        }`}
                        onClick={() => setSelectedGender(option.value)}
                      >
                        <span className="text-2xl">{option.emoji}</span>
                        <p className="mt-1 text-xs font-medium text-slate-700">{option.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-3 block text-sm font-medium text-slate-700">
                    Select Your Character Type
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {characterOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`rounded-xl border-2 p-3 text-center transition-all ${
                          selectedCharacter === option.value
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-slate-200 bg-white hover:border-purple-300'
                        }`}
                        onClick={() => setSelectedCharacter(option.value)}
                      >
                        <span className="text-2xl">{option.emoji}</span>
                        <p className="mt-1 text-xs font-medium text-slate-700">{option.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {generatedUsername && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-xl border-2 border-purple-500 bg-purple-50 p-4 text-center"
                  >
                    <p className="text-sm font-medium text-slate-600">Your AI-generated username:</p>
                    <p className="text-2xl font-bold text-purple-700">{generatedUsername}</p>
                  </motion.div>
                )}

                <div className="space-y-3">
                  {!generatedUsername ? (
                    <GlassButton
                      type="button"
                      variant="primary"
                      fullWidth
                      onClick={handleAIGenerate}
                      disabled={!selectedGender || !selectedCharacter}
                    >
                      <span className="flex items-center justify-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        Generate Username
                      </span>
                    </GlassButton>
                  ) : (
                    <GlassButton
                      type="button"
                      variant="primary"
                      fullWidth
                      onClick={useGeneratedUsername}
                    >
                      <span className="flex items-center justify-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        Use This Username
                      </span>
                    </GlassButton>
                  )}

                  <GlassButton
                    type="button"
                    variant="ghost"
                    fullWidth
                    onClick={() => setShowAIOptions(false)}
                  >
                    Back to Manual Entry
                  </GlassButton>
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </StepShell>
  )
}
