import { motion } from 'framer-motion'
import { useBrainGameTheme } from '../../context/BrainGameThemeContext'
import { Trophy, Star, Coin, ArrowRight, ArrowUp, Sparkles } from '../ui/icons'

type View = 'landing' | 'level-map' | 'gameplay' | 'congratulations' | 'leaderboard'

interface BrainGameCongratulationsProps {
  level: number
  timeTaken: number
  coinsEarned: number
  xpEarned: number
  stars: number
  onViewChange: (view: View) => void
}

export function BrainGameCongratulations({ level, timeTaken, coinsEarned, xpEarned, stars, onViewChange }: BrainGameCongratulationsProps) {
  const { themeConfig } = useBrainGameTheme()

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleNextLevel = () => {
    onViewChange('gameplay')
  }

  const handleBackToMap = () => {
    onViewChange('level-map')
  }

  return (
    <div 
      className="relative min-h-screen overflow-hidden"
      style={{ 
        background: `linear-gradient(135deg, ${themeConfig.background} 0%, ${themeConfig.secondary} 100%)`,
        color: themeConfig.text 
      }}
    >
      {/* Confetti Animation */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 100 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{
              background: [themeConfig.primary, themeConfig.secondary, themeConfig.accent, '#ffffff', '#ffd700'][i % 5],
              left: `${Math.random() * 100}%`,
              top: `-10%`,
            }}
            animate={{
              y: [0, window.innerHeight + 100],
              x: [0, (Math.random() - 0.5) * 200],
              rotate: [0, 360],
              opacity: [1, 0.8, 0],
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: 'easeOut',
            }}
          />
        ))}
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 6 + 2,
              height: Math.random() * 6 + 2,
              background: themeConfig.primary,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: 0.3,
            }}
            animate={{
              y: [0, -20, 0],
              x: [0, 15, 0],
              opacity: [0.3, 0.6, 0.3],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: Math.random() * 4 + 3,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <motion.div
          className="max-w-2xl w-full"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, type: 'spring' }}
        >
          {/* Trophy Animation */}
          <motion.div
            className="flex justify-center mb-8"
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
          >
            <motion.div
              animate={{ 
                y: [0, -20, 0],
                rotate: [0, 5, -5, 0],
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            >
              <Trophy className="w-32 h-32" style={{ color: '#ffd700', filter: 'drop-shadow(0 0 30px rgba(255, 215, 0, 0.6))' }} />
            </motion.div>
          </motion.div>

          {/* Congratulations Card */}
          <motion.div
            className="backdrop-blur-2xl rounded-3xl p-8 border-2 text-center"
            style={{
              background: themeConfig.glass,
              borderColor: themeConfig.primary,
              boxShadow: `0 0 60px ${themeConfig.glow}`,
            }}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <motion.h1
              className="text-5xl font-black mb-4"
              style={{ 
                background: `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
            >
              Level Completed!
            </motion.h1>

            <motion.p
              className="text-2xl font-semibold mb-8 opacity-80"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              Level {level}
            </motion.p>

            {/* Stars */}
            <motion.div
              className="flex justify-center gap-4 mb-8"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 }}
            >
              {[1, 2, 3].map((star) => (
                <motion.div
                  key={star}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ 
                    scale: star <= stars ? 1 : 0.5,
                    rotate: 0,
                  }}
                  transition={{ 
                    delay: 0.7 + star * 0.1,
                    type: 'spring'
                  }}
                >
                  <Star 
                    className="w-12 h-12" 
                    style={{ 
                      color: star <= stars ? '#ffd700' : 'rgba(255, 255, 255, 0.2)',
                      filter: star <= stars ? 'drop-shadow(0 0 10px rgba(255, 215, 0, 0.8))' : 'none',
                    }} 
                  />
                </motion.div>
              ))}
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <motion.div
                className="backdrop-blur-xl rounded-2xl p-4 border-2"
                style={{ 
                  background: `${themeConfig.primary}20`,
                  borderColor: themeConfig.primary,
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                  className="flex justify-center mb-2"
                >
                  <Coin className="w-8 h-8" style={{ color: '#ffd700' }} />
                </motion.div>
                <motion.p
                  className="text-3xl font-black"
                  style={{ color: themeConfig.primary }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.9, type: 'spring' }}
                >
                  +{coinsEarned}
                </motion.p>
                <p className="text-sm opacity-70">Coins Earned</p>
              </motion.div>

              <motion.div
                className="backdrop-blur-xl rounded-2xl p-4 border-2"
                style={{ 
                  background: `${themeConfig.primary}20`,
                  borderColor: themeConfig.primary,
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.85 }}
              >
                <Sparkles className="w-8 h-8 mx-auto mb-2" style={{ color: themeConfig.primary }} />
                <motion.p
                  className="text-3xl font-black"
                  style={{ color: themeConfig.primary }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.95, type: 'spring' }}
                >
                  +{xpEarned}
                </motion.p>
                <p className="text-sm opacity-70">XP Earned</p>
              </motion.div>

              <motion.div
                className="backdrop-blur-xl rounded-2xl p-4 border-2"
                style={{ 
                  background: `${themeConfig.primary}20`,
                  borderColor: themeConfig.primary,
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                  }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="flex justify-center mb-2"
                >
                  <span className="text-3xl">⏱️</span>
                </motion.div>
                <motion.p
                  className="text-3xl font-black"
                  style={{ color: themeConfig.primary }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1, type: 'spring' }}
                >
                  {formatTime(timeTaken)}
                </motion.p>
                <p className="text-sm opacity-70">Time Taken</p>
              </motion.div>
            </div>

            {/* Achievement Message */}
            <motion.div
              className="backdrop-blur-xl rounded-xl p-4 mb-8"
              style={{ background: `${themeConfig.accent}20` }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
            >
              <p className="text-lg font-semibold" style={{ color: themeConfig.accent }}>
                {stars === 3 ? '🏆 Perfect Performance!' : stars === 2 ? '⭐ Great Job!' : '👍 Well Done!'}
              </p>
              <p className="text-sm opacity-80 mt-1">
                {timeTaken <= 60 ? 'Lightning fast completion!' : timeTaken <= 90 ? 'Excellent timing!' : 'Steady progress!'}
              </p>
            </motion.div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <motion.button
                onClick={handleNextLevel}
                className="flex-1 py-4 rounded-2xl font-bold text-white text-lg"
                style={{
                  background: `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`,
                  boxShadow: `0 0 30px ${themeConfig.glow}`,
                }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.2 }}
                whileHover={{ scale: 1.05, boxShadow: `0 0 50px ${themeConfig.glow}` }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="flex items-center justify-center gap-2">
                  Next Level
                  <ArrowRight className="w-5 h-5" />
                </span>
              </motion.button>

              <motion.button
                onClick={handleBackToMap}
                className="flex-1 py-4 rounded-2xl font-bold text-lg border-2 backdrop-blur-xl"
                style={{
                  background: themeConfig.glass,
                  borderColor: themeConfig.primary,
                  color: themeConfig.text,
                }}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.3 }}
                whileHover={{ scale: 1.05, borderColor: themeConfig.accent }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="flex items-center justify-center gap-2">
                  <ArrowUp className="w-5 h-5 rotate-45" />
                  Level Map
                </span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
