import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useBrainGameTheme } from '../../context/BrainGameThemeContext'
import { Check, Lock, ArrowRight, ChevronDown, ArrowUp, Star, Trophy } from '../ui/icons'
import type { BrainGameLevel, BrainGameProgress } from '../../services/brainGameService'

type View = 'landing' | 'level-map' | 'gameplay' | 'leaderboard'

interface BrainGameLevelMapProps {
  levels: BrainGameLevel[]
  progress: BrainGameProgress
  onViewChange: (view: View) => void
  onLevelSelect: (level: BrainGameLevel) => void
}

export function BrainGameLevelMap({ levels, progress, onViewChange, onLevelSelect }: BrainGameLevelMapProps) {
  const { themeConfig } = useBrainGameTheme()
  const [selectedLevel, setSelectedLevel] = useState<BrainGameLevel | null>(null)

  const getLevelStatus = (levelNum: number) => {
    if (progress.completedLevels[String(levelNum)]) return 'completed'
    if (levelNum <= progress.currentLevel) return 'unlocked'
    return 'locked'
  }

  const handleLevelClick = (level: BrainGameLevel) => {
    const status = getLevelStatus(level.level)
    if (status === 'locked') return
    setSelectedLevel(level)
  }

  const handlePlayLevel = () => {
    if (selectedLevel) {
      onLevelSelect(selectedLevel)
      onViewChange('gameplay')
    }
  }

  // Create a unique futuristic path layout
  const createLevelPath = () => {
    const path: Array<{ level: number; x: number; y: number; direction: 'down' | 'right' | 'up' }> = []
    let x = 50
    let y = 10
    let direction: 'down' | 'right' | 'up' = 'down'

    for (let i = 1; i <= 50; i++) {
      path.push({ level: i, x, y, direction })

      // Create unique pattern
      if (i % 5 === 0) {
        direction = direction === 'down' ? 'right' : direction === 'right' ? 'up' : 'down'
      }

      if (direction === 'down') {
        y += 12
        if (y > 85) {
          y = 85
          direction = 'right'
        }
      } else if (direction === 'right') {
        x += 15
        if (x > 85) {
          x = 85
          direction = 'up'
        }
      } else {
        y -= 12
        if (y < 15) {
          y = 15
          direction = 'right'
        }
      }
    }

    return path
  }

  const levelPath = createLevelPath()

  const getDirectionIcon = (direction: string) => {
    switch (direction) {
      case 'down': return <ChevronDown className="w-4 h-4" />
      case 'right': return <ArrowRight className="w-4 h-4" />
      case 'up': return <ArrowUp className="w-4 h-4" />
      default: return null
    }
  }

  return (
    <div 
      className="relative min-h-screen overflow-hidden"
      style={{ 
        background: `linear-gradient(135deg, ${themeConfig.background} 0%, ${themeConfig.secondary} 100%)`,
        color: themeConfig.text 
      }}
    >
      {/* Animated Background Grid */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(${themeConfig.primary} 1px, transparent 1px),
              linear-gradient(90deg, ${themeConfig.primary} 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />
      </div>

      {/* Header */}
      <div className="relative z-10 p-6">
        <div className="flex items-center justify-between mb-8">
          <motion.button
            onClick={() => onViewChange('landing')}
            className="backdrop-blur-xl rounded-xl px-4 py-2 border border-white/20 flex items-center gap-2"
            style={{ background: themeConfig.glass }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowRight className="w-5 h-5 rotate-180" />
            <span>Back</span>
          </motion.button>

          <motion.h1
            className="text-3xl font-black"
            style={{ 
              background: `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Brain Game Progress Map
          </motion.h1>

          <div className="backdrop-blur-xl rounded-xl px-4 py-2 border border-white/20" style={{ background: themeConfig.glass }}>
            <span className="text-sm opacity-70">Progress:</span>
            <span className="font-bold ml-2" style={{ color: themeConfig.primary }}>
              {Object.keys(progress.completedLevels).length}/50
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <motion.div
            className="backdrop-blur-xl rounded-xl p-4 text-center border border-white/20"
            style={{ background: themeConfig.glass }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Trophy className="w-6 h-6 mx-auto mb-2" style={{ color: themeConfig.primary }} />
            <p className="text-2xl font-bold" style={{ color: themeConfig.primary }}>{progress.coins}</p>
            <p className="text-xs opacity-70">Total Coins</p>
          </motion.div>
          <motion.div
            className="backdrop-blur-xl rounded-xl p-4 text-center border border-white/20"
            style={{ background: themeConfig.glass }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Star className="w-6 h-6 mx-auto mb-2" style={{ color: themeConfig.primary }} />
            <p className="text-2xl font-bold" style={{ color: themeConfig.primary }}>{progress.totalXP}</p>
            <p className="text-xs opacity-70">Total XP</p>
          </motion.div>
          <motion.div
            className="backdrop-blur-xl rounded-xl p-4 text-center border border-white/20"
            style={{ background: themeConfig.glass }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Check className="w-6 h-6 mx-auto mb-2" style={{ color: themeConfig.primary }} />
            <p className="text-2xl font-bold" style={{ color: themeConfig.primary }}>{progress.badges.length}</p>
            <p className="text-xs opacity-70">Badges Earned</p>
          </motion.div>
        </div>
      </div>

      {/* Level Map */}
      <div className="relative z-10 px-6 pb-32" style={{ height: 'calc(100vh - 250px)' }}>
        <div className="relative w-full h-full">
          {/* SVG Path Connector */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
            <defs>
              <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={themeConfig.primary} stopOpacity="0.3" />
                <stop offset="100%" stopColor={themeConfig.secondary} stopOpacity="0.3" />
              </linearGradient>
            </defs>
            <path
              d={`M ${levelPath[0]?.x || 50}% ${levelPath[0]?.y || 10}% ${levelPath.map((p, i) => 
                i === 0 ? '' : `L ${p.x}% ${p.y}%`
              ).join(' ')}`}
              fill="none"
              stroke="url(#pathGradient)"
              strokeWidth="3"
              strokeDasharray="10,5"
              className="animate-pulse"
            />
          </svg>

          {/* Level Nodes */}
          {levelPath.map((pathPoint, index) => {
            const level = levels[index]
            const status = getLevelStatus(pathPoint.level)
            const isSelected = selectedLevel?.level === pathPoint.level

            return (
              <motion.div
                key={pathPoint.level}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                style={{
                  left: `${pathPoint.x}%`,
                  top: `${pathPoint.y}%`,
                  zIndex: 10,
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.02 }}
                onClick={() => handleLevelClick(level)}
              >
                {/* Direction Indicator */}
                {index < levelPath.length - 1 && (
                  <motion.div
                    className="absolute"
                    style={{
                      left: '50%',
                      top: '50%',
                      transform: 'translate(-50%, -50%)',
                      color: status === 'locked' ? 'rgba(255,255,255,0.2)' : themeConfig.primary,
                    }}
                    animate={{ 
                      x: pathPoint.direction === 'right' ? 20 : pathPoint.direction === 'down' ? 0 : -20,
                      y: pathPoint.direction === 'down' ? 20 : pathPoint.direction === 'up' ? -20 : 0,
                    }}
                  >
                    {getDirectionIcon(pathPoint.direction)}
                  </motion.div>
                )}

                {/* Level Node */}
                <motion.div
                  className={`relative w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg border-2 ${
                    isSelected ? 'scale-125' : ''
                  }`}
                  style={{
                    background: status === 'completed' 
                      ? `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`
                      : status === 'unlocked'
                        ? themeConfig.glass
                        : 'rgba(255,255,255,0.05)',
                    borderColor: status === 'completed'
                      ? themeConfig.primary
                      : status === 'unlocked'
                        ? themeConfig.primary
                        : 'rgba(255,255,255,0.1)',
                    boxShadow: isSelected 
                      ? `0 0 30px ${themeConfig.glow}`
                      : status === 'unlocked'
                        ? `0 0 15px ${themeConfig.glow}40`
                        : 'none',
                  }}
                  whileHover={{ scale: status === 'locked' ? 1 : 1.15 }}
                  whileTap={{ scale: status === 'locked' ? 1 : 0.9 }}
                  animate={isSelected ? {
                    boxShadow: [
                      `0 0 30px ${themeConfig.glow}`,
                      `0 0 50px ${themeConfig.glow}`,
                      `0 0 30px ${themeConfig.glow}`,
                    ],
                  } : {}}
                  transition={{ duration: 1.5, repeat: isSelected ? Infinity : 0 }}
                >
                  {status === 'completed' ? (
                    <Check className="w-6 h-6 text-white" />
                  ) : status === 'unlocked' ? (
                    <span style={{ color: themeConfig.primary }}>{pathPoint.level}</span>
                  ) : (
                    <Lock className="w-5 h-5 opacity-30" />
                  )}
                </motion.div>

                {/* Level Label */}
                <motion.div
                  className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 text-center whitespace-nowrap"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isSelected ? 1 : 0.7 }}
                >
                  <p className="text-xs font-semibold">{level?.title || `Level ${pathPoint.level}`}</p>
                  {status === 'completed' && (
                    <p className="text-xs opacity-70">
                      {progress.completedLevels[String(pathPoint.level)]?.stars} ⭐
                    </p>
                  )}
                </motion.div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Level Detail Modal */}
      <AnimatePresence>
        {selectedLevel && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ background: 'rgba(0,0,0,0.8)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedLevel(null)}
          >
            <motion.div
              className="backdrop-blur-2xl rounded-3xl p-8 max-w-md w-full border-2"
              style={{
                background: themeConfig.glass,
                borderColor: themeConfig.primary,
                boxShadow: `0 0 50px ${themeConfig.glow}`,
              }}
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-black mb-2" style={{ color: themeConfig.primary }}>
                    Level {selectedLevel.level}
                  </h2>
                  <p className="text-lg font-semibold">{selectedLevel.title}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-70">Class</p>
                  <p className="font-bold">{selectedLevel.class}</p>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-sm opacity-70 mb-1">Topic</p>
                  <p className="font-semibold">{selectedLevel.topic}</p>
                </div>
                <div>
                  <p className="text-sm opacity-70 mb-1">Story</p>
                  <p className="text-sm opacity-90">{selectedLevel.story}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="backdrop-blur-xl rounded-xl p-3 text-center" style={{ background: `${themeConfig.primary}20` }}>
                    <p className="text-2xl font-bold" style={{ color: themeConfig.primary }}>{selectedLevel.reward.xp}</p>
                    <p className="text-xs opacity-70">XP Reward</p>
                  </div>
                  <div className="backdrop-blur-xl rounded-xl p-3 text-center" style={{ background: `${themeConfig.primary}20` }}>
                    <p className="text-2xl font-bold" style={{ color: themeConfig.primary }}>{selectedLevel.reward.coins}</p>
                    <p className="text-xs opacity-70">Coins</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <motion.button
                  onClick={handlePlayLevel}
                  className="flex-1 py-3 rounded-xl font-bold text-white"
                  style={{
                    background: `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`,
                    boxShadow: `0 0 20px ${themeConfig.glow}`,
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Play Level
                </motion.button>
                <motion.button
                  onClick={() => setSelectedLevel(null)}
                  className="flex-1 py-3 rounded-xl font-bold border-2"
                  style={{
                    background: 'transparent',
                    borderColor: themeConfig.primary,
                    color: themeConfig.primary,
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Close
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
