import { motion } from 'framer-motion'
import { X, Settings } from 'lucide-react'

// Feature items with EXACT route mappings as specified in requirements
const FEATURE_ITEMS = [
  { 
    emoji: '🎤', 
    label: 'AI Voice Tutor', 
    description: '1) Explore Now',
    route: '/vibelearn_voice_page11.html'
  },
  { 
    emoji: '🗣️', 
    label: 'AI Speaking Practice', 
    description: '2) Explore Now',
    route: '/ai-speaking-practice'
  },
  { 
    emoji: '�️', 
    label: 'AI Public Speaking', 
    description: '3) Explore Now',
    route: '/ai-public-speaking'
  },
  { 
    emoji: '📅', 
    label: 'Study Plan', 
    description: '4) Explore Now',
    route: '/daily-plan'
  },
  { 
    emoji: '�', 
    label: 'Free Note', 
    description: '5) Explore Now',
    route: '/notes-learning'
  },
  { 
    emoji: '�', 
    label: 'AI Face to Face', 
    description: 'Explore Now',
    route: '/avatar/experience'
  },
]

type FeatureSelectionPageProps = {
  onClose: () => void
  onFeatureClick: (route: string) => void
}

export function FeatureSelectionPage({ onClose, onFeatureClick }: FeatureSelectionPageProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="glass w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl p-8 shadow-2xl border border-white/20 dark:border-gray-700/20"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Explore Features
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Select a feature to get started with your learning journey
            </p>
          </div>
          <button
            onClick={onClose}
            className="glass p-2 rounded-xl hover:bg-white/80 dark:hover:bg-gray-800/80 transition-colors"
            aria-label="Close"
          >
            <X className="w-6 h-6 text-gray-900 dark:text-gray-100" />
          </button>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURE_ITEMS.map((item, index) => (
            <motion.button
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onFeatureClick(item.route)}
              className="bg-purple-100/50 p-6 rounded-2xl hover:bg-purple-100/70 transition-all hover:scale-105 text-left group"
            >
              <div className="flex items-start gap-4">
                <span className="text-4xl group-hover:scale-110 transition-transform">
                  {item.emoji}
                </span>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                    {item.label}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {item.description}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Settings Feature Box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                Quick Settings
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Customize your learning experience
              </p>
            </div>
            <button
              onClick={() => onFeatureClick('/settings')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:opacity-90 transition-opacity"
            >
              Open Settings
            </button>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
