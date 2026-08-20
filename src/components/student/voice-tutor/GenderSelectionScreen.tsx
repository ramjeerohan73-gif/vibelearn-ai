import { AnimatePresence, motion } from 'framer-motion'
import { X, User, UserCircle } from '../../ui/icons'

export type AvatarGender = 'male' | 'female'

interface GenderSelectionScreenProps {
  isOpen: boolean
  onClose: () => void
  onSelectGender: (gender: AvatarGender) => void
}

export function GenderSelectionScreen({
  isOpen,
  onClose,
  onSelectGender,
}: GenderSelectionScreenProps) {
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
              <h2 className="text-2xl font-bold text-slate-900">Choose Your Avatar</h2>
              <p className="mt-2 text-sm text-slate-600">
                Select your AI tutor's appearance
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
              onClick={() => onSelectGender('male')}
              className="group relative overflow-hidden rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-8 text-left transition-all hover:border-blue-400 hover:shadow-xl"
            >
              <div className="relative z-10">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg">
                  <User className="h-10 w-10" />
                </div>
                <h3 className="mb-2 text-xl font-bold text-slate-900">Male Avatar</h3>
                <p className="text-sm text-slate-600">
                  Professional male AI tutor with natural speaking animations
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                    Male Voice
                  </span>
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                    Professional
                  </span>
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                    Natural
                  </span>
                </div>
              </div>
              <div className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-blue-200/50 blur-3xl" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectGender('female')}
              className="group relative overflow-hidden rounded-2xl border-2 border-pink-200 bg-gradient-to-br from-pink-50 to-rose-50 p-8 text-left transition-all hover:border-pink-400 hover:shadow-xl"
            >
              <div className="relative z-10">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg">
                  <UserCircle className="h-10 w-10" />
                </div>
                <h3 className="mb-2 text-xl font-bold text-slate-900">Female Avatar</h3>
                <p className="text-sm text-slate-600">
                  Friendly female AI tutor with warm speaking animations
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-pink-100 px-3 py-1 text-xs font-semibold text-pink-700">
                    Female Voice
                  </span>
                  <span className="rounded-full bg-pink-100 px-3 py-1 text-xs font-semibold text-pink-700">
                    Friendly
                  </span>
                  <span className="rounded-full bg-pink-100 px-3 py-1 text-xs font-semibold text-pink-700">
                    Warm
                  </span>
                </div>
              </div>
              <div className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-pink-200/50 blur-3xl" />
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
