import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../../hooks/useAuth'
import { useBrainGameTheme } from '../../context/BrainGameThemeContext'
import { Trophy, Play, Zap, Brain, Network, Sparkles } from '../ui/icons'

type View = 'landing' | 'level-map' | 'gameplay' | 'leaderboard'

export function BrainGameLanding({ onViewChange }: { onViewChange: (view: View) => void }) {
  const { user } = useAuth()
  const { themeConfig } = useBrainGameTheme()
  const [coins, _setCoins] = useState(3500)
  const [hoveredButton, setHoveredButton] = useState<string | null>(null)

  const handlePlayNow = () => {
    onViewChange('level-map')
  }

  const handleLeaderboard = () => {
    onViewChange('leaderboard')
  }

  const handleLevelMap = () => {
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
      {/* Floating Particles Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 50 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 4 + 2,
              height: Math.random() * 4 + 2,
              background: themeConfig.primary,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: 0.3,
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, 20, 0],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* User Info Area - Top Right */}
      <div className="absolute top-6 right-6 z-20">
        <motion.div
          className="backdrop-blur-xl rounded-2xl p-4 border border-white/20 shadow-2xl"
          style={{
            background: themeConfig.glass,
            borderColor: themeConfig.glow,
          }}
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <motion.span
                className="text-2xl"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              >
                🪙
              </motion.span>
              <div className="text-right">
                <p className="text-xs opacity-70">Coins</p>
                <p className="text-xl font-bold" style={{ color: themeConfig.primary }}>
                  {coins.toLocaleString()}
                </p>
              </div>
            </div>
            <div className="h-8 w-px bg-white/20" />
            <div className="flex items-center gap-2">
              <span className="text-2xl">👤</span>
              <div className="text-right">
                <p className="text-xs opacity-70">Username</p>
                <p className="text-lg font-semibold">{user?.displayName || 'DreamArora'}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Brain Level Chain Icon - Top Left */}
      <motion.button
        onClick={handleLevelMap}
        className="absolute top-6 left-6 z-20 backdrop-blur-xl rounded-2xl p-4 border border-white/20 shadow-2xl group"
        style={{
          background: themeConfig.glass,
          borderColor: themeConfig.glow,
        }}
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          animate={{ 
            rotate: [0, 5, -5, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        >
          <Network className="w-8 h-8" style={{ color: themeConfig.primary }} />
        </motion.div>
        <p className="text-xs mt-2 font-semibold opacity-70 group-hover:opacity-100 transition-opacity">
          Progress Map
        </p>
      </motion.button>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center">
        <div className="container mx-auto px-6 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Side - Hero Section */}
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                className="inline-block mb-4 px-4 py-2 rounded-full text-sm font-semibold"
                style={{
                  background: `linear-gradient(135deg, ${themeConfig.primary}20, ${themeConfig.secondary}20)`,
                  border: `1px solid ${themeConfig.primary}40`,
                  color: themeConfig.primary,
                }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                ✨ Premium Educational Gaming
              </motion.div>

              <h1 className="text-5xl lg:text-7xl font-black mb-6 leading-tight">
                <motion.span
                  className="block"
                  style={{ 
                    background: `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  PLAY GAMES.
                </motion.span>
                <motion.span
                  className="block"
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  MASTER KNOWLEDGE.
                </motion.span>
              </h1>

              <motion.p
                className="text-lg opacity-80 mb-8 max-w-lg"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
              >
                Fun study games across all subjects. Improve your skills, challenge your mind and become a topper!
              </motion.p>

              <div className="flex flex-wrap gap-4">
                <motion.button
                  onClick={handlePlayNow}
                  className="relative px-8 py-4 rounded-2xl font-bold text-white text-lg overflow-hidden group"
                  style={{
                    background: `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`,
                    boxShadow: `0 0 30px ${themeConfig.glow}`,
                  }}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  whileHover={{ scale: 1.05, boxShadow: `0 0 50px ${themeConfig.glow}` }}
                  whileTap={{ scale: 0.95 }}
                  onHoverStart={() => setHoveredButton('play')}
                  onHoverEnd={() => setHoveredButton(null)}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <Play className="w-5 h-5" />
                    Play Now
                  </span>
                  <motion.div
                    className="absolute inset-0 bg-white/20"
                    initial={{ x: '-100%' }}
                    animate={hoveredButton === 'play' ? { x: '100%' } : { x: '-100%' }}
                    transition={{ duration: 0.5 }}
                  />
                </motion.button>

                <motion.button
                  onClick={handleLeaderboard}
                  className="relative px-8 py-4 rounded-2xl font-bold text-lg overflow-hidden group backdrop-blur-xl"
                  style={{
                    background: themeConfig.glass,
                    border: `2px solid ${themeConfig.primary}40`,
                    color: themeConfig.text,
                  }}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.9 }}
                  whileHover={{ 
                    scale: 1.05, 
                    borderColor: themeConfig.primary,
                    boxShadow: `0 0 30px ${themeConfig.glow}`,
                  }}
                  whileTap={{ scale: 0.95 }}
                  onHoverStart={() => setHoveredButton('leaderboard')}
                  onHoverEnd={() => setHoveredButton(null)}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <Trophy className="w-5 h-5" style={{ color: themeConfig.primary }} />
                    Leaderboard
                  </span>
                  <motion.div
                    className="absolute inset-0"
                    style={{ background: `${themeConfig.primary}10` }}
                    initial={{ x: '-100%' }}
                    animate={hoveredButton === 'leaderboard' ? { x: '100%' } : { x: '-100%' }}
                    transition={{ duration: 0.5 }}
                  />
                </motion.button>
              </div>

              {/* Stats */}
              <motion.div
                className="mt-12 grid grid-cols-3 gap-4"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1 }}
              >
                {[
                  { icon: Zap, label: '50 Levels', value: '50' },
                  { icon: Brain, label: 'Subjects', value: '5+' },
                  { icon: Sparkles, label: 'Rewards', value: '∞' },
                ].map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    className="backdrop-blur-xl rounded-xl p-4 text-center border border-white/10"
                    style={{ background: themeConfig.glass }}
                    whileHover={{ scale: 1.05, borderColor: themeConfig.primary }}
                    transition={{ delay: 1 + index * 0.1 }}
                  >
                    <stat.icon className="w-6 h-6 mx-auto mb-2" style={{ color: themeConfig.primary }} />
                    <p className="text-2xl font-bold" style={{ color: themeConfig.primary }}>{stat.value}</p>
                    <p className="text-xs opacity-70">{stat.label}</p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right Side - Animated Visual Area */}
            <motion.div
              className="relative"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              {/* 3D Game Controller */}
              <motion.div
                className="relative w-full aspect-square max-w-lg mx-auto"
                animate={{ 
                  rotateY: [0, 10, -10, 0],
                  rotateX: [0, 5, -5, 0],
                }}
                transition={{ 
                  duration: 8, 
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
              >
                {/* Controller Base */}
                <motion.div
                  className="absolute inset-0 rounded-3xl backdrop-blur-2xl border-2 border-white/20 shadow-2xl"
                  style={{
                    background: `linear-gradient(135deg, ${themeConfig.glass}, ${themeConfig.background})`,
                    borderColor: themeConfig.glow,
                  }}
                  whileHover={{ scale: 1.02 }}
                >
                  {/* D-Pad */}
                  <motion.div
                    className="absolute left-8 top-1/2 -translate-y-1/2 w-24 h-24"
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full" style={{ background: themeConfig.primary }} />
                    </div>
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full" style={{ background: themeConfig.primary }} />
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full" style={{ background: themeConfig.primary }} />
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full" style={{ background: themeConfig.primary }} />
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full" style={{ background: themeConfig.primary }} />
                  </motion.div>

                  {/* Action Buttons */}
                  <div className="absolute right-8 top-1/2 -translate-y-1/2 w-24 h-24">
                    <motion.div
                      className="absolute top-0 right-0 w-8 h-8 rounded-full"
                      style={{ background: themeConfig.accent }}
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.5 }}
                    />
                    <motion.div
                      className="absolute bottom-0 right-0 w-8 h-8 rounded-full"
                      style={{ background: themeConfig.accent }}
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.7 }}
                    />
                    <motion.div
                      className="absolute top-0 left-0 w-8 h-8 rounded-full"
                      style={{ background: themeConfig.accent }}
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.3 }}
                    />
                    <motion.div
                      className="absolute bottom-0 left-0 w-8 h-8 rounded-full"
                      style={{ background: themeConfig.accent }}
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.9 }}
                    />
                  </div>

                  {/* Center Screen */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      className="w-32 h-24 rounded-lg backdrop-blur-xl border-2 border-white/30 flex items-center justify-center"
                      style={{ background: themeConfig.glass }}
                      animate={{ 
                        boxShadow: [`0 0 20px ${themeConfig.glow}`, `0 0 40px ${themeConfig.glow}`, `0 0 20px ${themeConfig.glow}`],
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Brain className="w-12 h-12" style={{ color: themeConfig.primary }} />
                    </motion.div>
                  </div>
                </motion.div>

                {/* Floating Educational Icons */}
                {[
                  { icon: '📚', x: -20, y: -30, delay: 0 },
                  { icon: '🧬', x: 30, y: -40, delay: 0.5 },
                  { icon: '⚗️', x: -30, y: 40, delay: 1 },
                  { icon: '🔬', x: 35, y: 35, delay: 1.5 },
                  { icon: '🎯', x: 0, y: -50, delay: 2 },
                ].map((item) => (
                  <motion.div
                    key={item.icon}
                    className="absolute text-4xl"
                    style={{
                      left: `calc(50% + ${item.x}%)`,
                      top: `calc(50% + ${item.y}%)`,
                    }}
                    animate={{
                      y: [0, -15, 0],
                      rotate: [0, 10, -10, 0],
                      scale: [1, 1.1, 1],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      delay: item.delay,
                      ease: 'easeInOut',
                    }}
                  >
                    {item.icon}
                  </motion.div>
                ))}

                {/* Subject Books Stack */}
                <motion.div
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col gap-1"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {['MATHS', 'PHYSICS', 'CHEMISTRY', 'BIOLOGY'].map((subject, i) => (
                    <motion.div
                      key={subject}
                      className="px-4 py-1 rounded text-xs font-bold text-white text-center"
                      style={{
                        background: `linear-gradient(90deg, ${themeConfig.primary}, ${themeConfig.secondary})`,
                        transform: `rotate(${-2 + i}deg)`,
                      }}
                      whileHover={{ scale: 1.1, rotate: 0 }}
                    >
                      {subject}
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
