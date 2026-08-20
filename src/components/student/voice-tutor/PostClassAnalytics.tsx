import { motion } from 'framer-motion'
import { FileText, Home, ListChecks, Star } from '../../ui/icons'
import { GlassButton } from '../../ui/GlassButton'

const MOCK_MCQS = [
  {
    q: 'What is the main theme discussed in your session?',
    options: ['Growth mindset', 'Memorization only', 'Avoiding practice', 'None'],
    answer: 0,
  },
  {
    q: 'Which study technique did the AI recommend?',
    options: ['Spaced repetition', 'Skipping reviews', 'No notes', 'Random guessing'],
    answer: 0,
  },
]

export function PostClassAnalytics() {
  const voicePhase = 'analytics'
  const postClass = { score: 85, duration: 120, rating: 0, showNotes: false, showMcqs: false }
  const setPostClass = (_data: any) => {}
  const activeTutorSession = { id: 'local_session', interactionScore: 85, micActiveMs: 120000 }
  const returnHome = () => {}

  if (voicePhase !== 'analytics') return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-br from-slate-50 via-white to-blue-50 p-4 sm:p-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-2xl glass-panel p-6 sm:p-10"
      >
        <h2 className="text-2xl font-bold text-slate-900">Session Complete</h2>
        <p className="mt-1 text-slate-600">How was your AI tutoring experience?</p>

        {activeTutorSession && (
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white/75 p-4">
            <p className="text-xs font-black uppercase tracking-wide text-slate-500">
              Verification result
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              Score {activeTutorSession.interactionScore} · Mic active{' '}
              {Math.round(activeTutorSession.micActiveMs / 1000)}s · Completion updates
              automatically from this evidence.
            </p>
          </div>
        )}

        <div className="mt-8">
          <p className="mb-3 text-sm font-semibold text-slate-700">Rate this Session</p>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <motion.button
                key={n}
                type="button"
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setPostClass({ rating: n })}
                className="text-3xl transition-opacity"
                aria-label={`Rate ${n} stars`}
              >
                <Star
                  className={`h-8 w-8 ${
                    n <= postClass.rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-200'
                  }`}
                />
              </motion.button>
            ))}
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <GlassButton
            variant="secondary"
            fullWidth
            onClick={() => setPostClass({ showNotes: true, showMcqs: false })}
          >
            <span className="flex items-center justify-center gap-2">
              <FileText className="h-4 w-4" />
              Convert this Conversation into Study Notes
            </span>
          </GlassButton>
          <GlassButton
            variant="secondary"
            fullWidth
            onClick={() => setPostClass({ showMcqs: true, showNotes: false })}
          >
            <span className="flex items-center justify-center gap-2">
              <ListChecks className="h-4 w-4" />
              Make MCQs based on this Conversation
            </span>
          </GlassButton>
        </div>

        {postClass.showNotes && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 rounded-xl border border-blue-200/80 bg-blue-50/50 p-4"
          >
            <h3 className="font-bold text-slate-800">AI Study Notes</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
              <li>Key concept: Breaking problems into smaller SLO-sized chunks.</li>
              <li>Reminder: Use voice notes after each 30-minute block.</li>
              <li>Action: Review Questions 1–3 before tomorrow&apos;s merged session.</li>
            </ul>
          </motion.div>
        )}

        {postClass.showMcqs && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 space-y-4"
          >
            {MOCK_MCQS.map((mcq, i) => (
              <div
                key={i}
                className="rounded-xl border border-violet-200/80 bg-violet-50/40 p-4"
              >
                <p className="font-semibold text-slate-800">
                  {i + 1}. {mcq.q}
                </p>
                <ul className="mt-2 space-y-1">
                  {mcq.options.map((opt, j) => (
                    <li key={j}>
                      <button
                        type="button"
                        className="w-full rounded-lg bg-white/80 px-3 py-2 text-left text-sm text-slate-700 hover:bg-white"
                      >
                        {String.fromCharCode(65 + j)}. {opt}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </motion.div>
        )}

        <GlassButton variant="primary" fullWidth className="mt-8" onClick={returnHome}>
          <span className="flex items-center justify-center gap-2">
            <Home className="h-4 w-4" />
            Back to Homepage
          </span>
        </GlassButton>
      </motion.div>
    </motion.div>
  )
}
