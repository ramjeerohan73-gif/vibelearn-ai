import { FormEvent, useState } from 'react'
import { motion } from 'framer-motion'
import { useOnboarding } from '../../hooks/useOnboarding'
import { StepShell } from '../layout/StepShell'
import { GlassButton } from '../ui/GlassButton'
import { GlassInput } from '../ui/GlassInput'
import { Mail } from 'lucide-react'

export function ParentEmailScreen() {
  const { dispatch } = useOnboarding()
  const [parentEmail, setParentEmail] = useState('')
  const [error, setError] = useState('')

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleContinue = (event: FormEvent) => {
    event.preventDefault()
    const cleanParentEmail = parentEmail.trim()
    
    if (cleanParentEmail && !validateEmail(cleanParentEmail)) {
      setError('Please enter a valid email address')
      return
    }

    setError('')
    
    // Store parent email locally
    if (cleanParentEmail) {
      localStorage.setItem('vibelearn_parent_email', cleanParentEmail)
    }
    
    dispatch({ type: 'GO_TO_USERNAME_CREATION' })
  }

  const handleSkip = () => {
    dispatch({ type: 'GO_TO_USERNAME_CREATION' })
  }

  return (
    <StepShell maxWidth="md" centerTitle={false}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto w-full max-w-md"
      >
        <div className="glass-panel p-8">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-slate-900">
              Set Parent Email
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Stay connected with your learning journey. Add your parent's email to receive important academic updates.
            </p>
          </div>

          <form onSubmit={handleContinue} className="space-y-5">
            <div className="space-y-2">
              <GlassInput
                label="Parent Email Address"
                type="email"
                placeholder="parent@example.com"
                value={parentEmail}
                onChange={(event) => setParentEmail(event.target.value)}
                icon={Mail}
                autoComplete="email"
              />
              {error && (
                <p className="text-sm font-medium text-red-500" role="alert">
                  {error}
                </p>
              )}
            </div>

            <GlassButton type="submit" variant="primary" fullWidth>
              Continue
            </GlassButton>

            <GlassButton 
              type="button" 
              variant="secondary" 
              fullWidth
              onClick={handleSkip}
            >
              Skip for Now
            </GlassButton>
          </form>
        </div>
      </motion.div>
    </StepShell>
  )
}
