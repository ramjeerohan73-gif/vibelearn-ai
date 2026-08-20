import { AnimatePresence, motion } from 'framer-motion'
import { User, Mic, X } from '../../ui/icons'

interface AvatarSelectionScreenProps {
  isOpen: boolean
  onClose: () => void
  onSelectWithAvatar: () => void
  onSelectWithoutAvatar: () => void
}

export function AvatarSelectionScreen({
  isOpen,
  onClose,
  onSelectWithAvatar,
  onSelectWithoutAvatar,
}: AvatarSelectionScreenProps) {
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          className="glass-panel w-full max-w-2xl p-8 sm:p-12"
        >
          <div className="mb-8 flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Choose Your Learning Experience</h2>
              <p className="mt-2 text-sm text-slate-600">
                Select how you want to interact with your AI tutor
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onSelectWithAvatar}
              className="group relative overflow-hidden rounded-2xl border-2 border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 p-8 text-left transition-all hover:border-violet-400 hover:shadow-xl"
            >
              <div className="relative z-10">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg">
                  <User className="h-8 w-8" />
                </div>
                <h3 className="mb-2 text-xl font-bold text-slate-900">Talk With Avatar</h3>
                <p className="text-sm text-slate-600">
                  Interact with a realistic AI avatar that speaks and responds naturally
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                    Realistic Avatar
                  </span>
                  <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                    Natural Animations
                  </span>
                  <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                    Lip Sync
                  </span>
                </div>
              </div>
              <div className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-violet-200/50 blur-3xl" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onSelectWithoutAvatar}
              className="group relative overflow-hidden rounded-2xl border-2 border-slate-200 bg-gradient-to-br from-slate-50 to-gray-50 p-8 text-left transition-all hover:border-slate-400 hover:shadow-xl"
            >
              <div className="relative z-10">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-slate-500 to-gray-500 text-white shadow-lg">
                  <Mic className="h-8 w-8" />
                </div>
                <h3 className="mb-2 text-xl font-bold text-slate-900">Talk Without Avatar</h3>
                <p className="text-sm text-slate-600">
                  Voice-only interaction with your AI tutor - focus on conversation
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    Voice Only
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    Faster Response
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    Minimal Distraction
                  </span>
                </div>
              </div>
              <div className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-slate-200/50 blur-3xl" />
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
