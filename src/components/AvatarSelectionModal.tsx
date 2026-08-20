import { motion, AnimatePresence } from 'framer-motion'
import { X, Mic } from 'lucide-react'

type AvatarGender = 'male' | 'female'

interface AvatarSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectAvatar: (gender: AvatarGender) => void
}

export function AvatarSelectionModal({ isOpen, onClose, onSelectAvatar }: AvatarSelectionModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-indigo-500/30 bg-[#0a0a1a]/90 p-8 backdrop-blur-md">
              <button
                onClick={onClose}
                className="absolute right-4 top-4 rounded-full p-2 text-gray-400 hover:text-white transition-colors"
              >
                <X className="h-6 w-6" />
              </button>

              <div className="mb-8 text-center">
                <h2 className="mb-2 text-2xl font-bold text-white">Choose Your AI Tutor</h2>
                <p className="text-gray-400">Select an avatar to begin your session</p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {/* Male Avatar Card */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onSelectAvatar('male')}
                  className="relative overflow-hidden rounded-xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 p-6 backdrop-blur-md hover:border-cyan-500/60 transition-all"
                >
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 rounded-full bg-cyan-500/30 blur-xl"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.4, 1], opacity: [1, 0, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="absolute inset-0 rounded-full border-2 border-cyan-500"
                      />
                      <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-blue-500">
                        <Mic className="h-10 w-10 text-white" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">Talk with Male Avatar</h3>
                      <p className="text-sm text-gray-400">🎙️ Voice-enabled AI tutor</p>
                    </div>
                  </div>
                </motion.button>

                {/* Female Avatar Card */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onSelectAvatar('female')}
                  className="relative overflow-hidden rounded-xl border border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-pink-500/10 p-6 backdrop-blur-md hover:border-purple-500/60 transition-all"
                >
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 rounded-full bg-purple-500/30 blur-xl"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.4, 1], opacity: [1, 0, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="absolute inset-0 rounded-full border-2 border-purple-500"
                      />
                      <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500">
                        <Mic className="h-10 w-10 text-white" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">Talk with Female Avatar</h3>
                      <p className="text-sm text-gray-400">🎙️ Voice-enabled AI tutor</p>
                    </div>
                  </div>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
