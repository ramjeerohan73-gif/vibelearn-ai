import { motion, AnimatePresence } from 'framer-motion'

import { X } from 'lucide-react'

import { useTheme } from '../../context/ThemeContext'



const MENU_ITEMS = [

  { emoji: '', label: 'AI Speaking Practice', route: '/ai-speaking-practice', description: 'Practice speaking with AI tutor 🎤' },

  { emoji: '🎤', label: 'AI Public Speaking', route: '/ai-public-speaking', description: 'Practice public speaking with AI feedback 📚' },

  { emoji: '📚', label: 'Visualization Learning', route: '/notes-learning', description: 'Interactive visual learning with AI tutor 📅' },

  { emoji: '📅', label: 'Study Planner', route: '/daily-plan', description: 'Plan your daily study schedule ⚙️' },

  { emoji: '⚙️', label: 'Settings', route: '/settings', description: 'Configure your preferences' },

]



interface MenuPageProps {

  isOpen: boolean

  onClose: () => void

  onNavigate: (route: string) => void

}



export function MenuPage({ isOpen, onClose, onNavigate }: MenuPageProps) {

  const { themeConfig } = useTheme()



  const handleNavigate = (route: string) => {

    onNavigate(route)

    onClose()

  }



  return (

    <AnimatePresence>

      {isOpen && (

        <motion.div

          initial={{ opacity: 0 }}

          animate={{ opacity: 1 }}

          exit={{ opacity: 0 }}

          transition={{ duration: 0.3 }}

          className="fixed inset-0 z-50 flex items-center justify-center"

          onClick={onClose}

        >

          {/* Backdrop */}

          <motion.div

            initial={{ opacity: 0 }}

            animate={{ opacity: 1 }}

            exit={{ opacity: 0 }}

            className="absolute inset-0 bg-black/60 backdrop-blur-sm"

          />



          {/* Menu Panel */}

          <motion.div

            initial={{ scale: 0.9, y: 20, opacity: 0 }}

            animate={{ scale: 1, y: 0, opacity: 1 }}

            exit={{ scale: 0.9, y: 20, opacity: 0 }}

            transition={{ type: 'spring', damping: 25, stiffness: 300 }}

            onClick={(e) => e.stopPropagation()}

            className="relative w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-3xl shadow-2xl"

            style={{

              background: `linear-gradient(135deg, ${themeConfig.background} 0%, rgba(255,255,255,0.95) 100%)`,

            }}

          >

            {/* Header */}

            <div className="border-b border-white/20 px-8 py-6" style={{

              background: 'rgba(255, 255, 255, 0.55)',

              backdropFilter: 'blur(18px)',

              WebkitBackdropFilter: 'blur(18px)',

            }}>

              <div className="flex items-center justify-between">

                <div>

                  <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">

                    Menu

                  </h2>

                  <p className="text-gray-600 dark:text-gray-400 mt-1">

                    Navigate to any feature

                  </p>

                </div>

                <button

                  onClick={onClose}

                  className="p-3 rounded-xl hover:bg-white/80 transition-colors"

                  style={{

                    background: 'rgba(255, 255, 255, 0.55)',

                    backdropFilter: 'blur(18px)',

                    WebkitBackdropFilter: 'blur(18px)',

                    border: '1px solid rgba(255, 255, 255, 0.7)',

                  }}

                  aria-label="Close menu"

                >

                  <X className="w-6 h-6 text-gray-900 dark:text-gray-100" />

                </button>

              </div>

            </div>



            {/* Menu Items Grid */}

            <div className="overflow-y-auto max-h-[calc(90vh-140px)] p-8">

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                {MENU_ITEMS.map((item, index) => (

                  <motion.button

                    key={item.label}

                    initial={{ opacity: 0, y: 20 }}

                    animate={{ opacity: 1, y: 0 }}

                    transition={{ delay: index * 0.05 }}

                    onClick={() => handleNavigate(item.route)}

                    className="bg-white/70 p-6 rounded-2xl hover:bg-white/80 transition-all hover:scale-105 text-left group"

                  >

                    <div className="flex items-start gap-4">

                      <div className="text-4xl group-hover:scale-110 transition-transform">

                        {item.emoji}

                      </div>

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

            </div>

          </motion.div>

        </motion.div>

      )}

    </AnimatePresence>

  )

}

