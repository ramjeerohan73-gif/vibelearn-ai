import { motion } from 'framer-motion'
import { useOnboarding } from '../hooks/useOnboarding'

export function RoleSelectionCards() {
  const { dispatch } = useOnboarding()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-4xl px-4"
    >
      <div className="mb-8 text-center">
        <h1 className="mb-3 text-3xl font-bold text-slate-900">Welcome to VibeLearn AI</h1>
        <p className="text-slate-600">Choose a workspace to continue</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Student Card */}
        <motion.div
          whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(99, 102, 241, 0.3)' }}
          className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-white p-10 backdrop-blur-md"
        >
          <div className="mb-6 flex items-center gap-3">
            <span className="text-4xl">🧑‍🎓</span>
            <h2 className="text-2xl font-bold text-slate-900">Continue as Student</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="text-xl">📅</span>
              <div>
                <p className="font-semibold text-slate-900">Smart Micro-Study Planner</p>
                <p className="text-sm text-gray-600">Stress-free schedule</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="text-xl">🛑</span>
              <div>
                <p className="font-semibold text-slate-900">Anonymous "I'm Stuck" Panic Button</p>
                <p className="text-sm text-gray-600">Instant help when overwhelmed</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="text-xl">🎙️</span>
              <div>
                <p className="font-semibold text-slate-900">Voice Note-Taking & AI Explainer</p>
                <p className="text-sm text-gray-600">Hands-free learning capture</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="text-xl">🪙</span>
              <div>
                <p className="font-semibold text-slate-900">Earn SchoolBucks (Virtual Rewards)</p>
                <p className="text-sm text-gray-600">Gamified progress rewards</p>
              </div>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => dispatch({ type: 'GO_TO_STUDENT_AUTH' })}
            className="mt-6 w-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 py-3 font-semibold text-white shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50"
          >
            Continue
          </motion.button>
        </motion.div>

        {/* Teacher Card */}
        <motion.div
          whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(99, 102, 241, 0.3)' }}
          className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-white p-10 backdrop-blur-md"
        >
          <div className="mb-6 flex items-center gap-3">
            <span className="text-4xl">👩‍🏫</span>
            <h2 className="text-2xl font-bold text-slate-900">Continue as Teacher</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="text-xl">⚠️</span>
              <div>
                <p className="font-semibold text-slate-900">Real-time Class Difficulty Alerts</p>
                <p className="text-sm text-gray-600">Spot struggling learners early</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="text-xl">🤖</span>
              <div>
                <p className="font-semibold text-slate-900">AI Feedback Translator</p>
                <p className="text-sm text-gray-600">For peaceful PTMs</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="text-xl">🔮</span>
              <div>
                <p className="font-semibold text-slate-900">AI Syllabus Predictive Analysis</p>
                <p className="text-sm text-gray-600">Board Guess Papers</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="text-xl">🪙</span>
              <div>
                <p className="font-semibold text-slate-900">Discipline Gamification Control Center</p>
                <p className="text-sm text-gray-600">Reward positive classroom behavior</p>
              </div>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => dispatch({ type: 'GO_TO_TEACHER_AUTH' })}
            className="mt-6 w-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 py-3 font-semibold text-white shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50"
          >
            Continue
          </motion.button>
        </motion.div>
      </div>

      <p className="mt-6 text-center text-xs text-gray-500">
        By continuing, you agree to our Terms of Service and Privacy Policy
      </p>
    </motion.div>
  )
}
