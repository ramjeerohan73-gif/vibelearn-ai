import { motion } from 'framer-motion'
import { Mic } from 'lucide-react'

export function AvatarHeroSection({ onMicClick, avatarGender }) {
  const getAvatarGradient = () => {
    return avatarGender === 'male' 
      ? 'from-blue-400 via-cyan-400 to-blue-500'
      : 'from-purple-400 via-pink-400 to-purple-500'
  }

  return (
    <div className="flex flex-col items-center justify-center py-12">
      {/* Main Avatar Circle */}
      <div className="relative mb-8">
        {/* Outer glow rings */}
        <motion.div
          animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500/30 to-purple-500/30 blur-2xl"
        />
        <motion.div
          animate={{ scale: [1, 1.8, 1], opacity: [1, 0, 1] }}
          transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
          className="absolute inset-0 rounded-full border-2 border-cyan-500/50"
        />
        
        {/* Main circle */}
        <div className="relative h-64 w-64">
          <motion.div
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full bg-gradient-to-br from-[#050510] to-[#0d0d2b] border border-cyan-500/30 backdrop-blur-md"
          >
            {/* AVATAR Text */}
            <motion.h1
              className={`absolute inset-0 flex items-center justify-center text-6xl font-black bg-gradient-to-r ${getAvatarGradient()} bg-clip-text text-transparent`}
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              AVATAR
            </motion.h1>
          </motion.div>
        </div>
      </div>

      {/* Text below avatar */}
      <div className="mb-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-3xl font-bold text-white mb-2">AI Tutor</h2>
          <p className="text-gray-400 text-lg">Your Personal AI Learning Partner</p>
        </motion.div>
      </div>

      {/* Microphone Button */}
      <div className="relative mb-4">
        {/* Animated rings */}
        <motion.div
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute inset-0 rounded-full bg-cyan-500/30 blur-xl"
        />
        <motion.div
          animate={{ scale: [1, 1.8, 1], opacity: [1, 0, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
          className="absolute inset-0 rounded-full border-2 border-cyan-500"
        />
        
        {/* Mic button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onMicClick}
          className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50"
        >
          <Mic className="h-10 w-10" />
        </motion.button>
      </div>

      {/* Tap or Hold to Speak */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-gray-400 text-sm"
      >
        Tap or Hold to Speak
      </motion.p>
    </div>
  )
}
