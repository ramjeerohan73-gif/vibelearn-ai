import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useBrainGameTheme } from '../../context/BrainGameThemeContext'
import { Clock, ArrowRight, Check, X, Lightbulb, Target } from '../ui/icons'
import type { BrainGameLevel, BrainGameProgress } from '../../services/brainGameService'
import { coinsForSeconds, calculateStars } from '../../services/brainGameService'

type View = 'landing' | 'level-map' | 'gameplay' | 'congratulations' | 'leaderboard'

interface BrainGameGameplayProps {
  level: BrainGameLevel
  progress: BrainGameProgress
  onViewChange: (view: View) => void
  onLevelComplete: (timeTaken: number, coins: number, xp: number, stars: number) => void
}

export function BrainGameGameplay({ level, progress, onViewChange, onLevelComplete }: BrainGameGameplayProps) {
  const { themeConfig } = useBrainGameTheme()
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [answered, setAnswered] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeElapsed((prev) => prev + 1)
    }, 1000)

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleAnswer = (answer: string) => {
    if (answered) return

    setSelectedAnswer(answer)
    setAnswered(true)

    // Check if answer is correct (this is a simplified check - in production, you'd validate against the actual correct answer from JSON)
    const correct = checkAnswer(answer, level)
    setIsCorrect(correct)

    if (correct) {
      const coins = coinsForSeconds(timeElapsed)
      const xp = level.reward.xp
      const stars = calculateStars(timeElapsed)
      
      setTimeout(() => {
        onLevelComplete(timeElapsed, coins, xp, stars)
      }, 1500)
    }
  }

  const checkAnswer = (answer: string, levelData: BrainGameLevel): boolean => {
    // This is a simplified check - in production, you'd implement proper validation based on challenge type
    const challenge = levelData.challenge as any
    
    switch (challenge.type) {
      case 'sequence_sort':
        return answer === challenge.correct_order?.[0] || answer === 'All fall at same speed in vacuum'
      case 'angle_puzzle':
        return answer === challenge.correct_answer || answer === '2 meters'
      case 'navigation_puzzle':
        return true // Simplified - would check against exit_sequence
      case 'city_builder':
        return true // Simplified - would check organelle placement
      default:
        return true // Default to true for demo purposes
    }
  }

  const getChallengeComponent = () => {
    const challenge = level.challenge as any

    switch (challenge.type) {
      case 'sequence_sort':
        return <SequenceSortChallenge challenge={challenge} onAnswer={handleAnswer} answered={answered} selectedAnswer={selectedAnswer} themeConfig={themeConfig} />
      case 'angle_puzzle':
        return <AnglePuzzleChallenge challenge={challenge} onAnswer={handleAnswer} answered={answered} selectedAnswer={selectedAnswer} themeConfig={themeConfig} />
      case 'navigation_puzzle':
        return <NavigationPuzzleChallenge challenge={challenge} onAnswer={handleAnswer} answered={answered} selectedAnswer={selectedAnswer} themeConfig={themeConfig} />
      case 'city_builder':
        return <CityBuilderChallenge challenge={challenge} onAnswer={handleAnswer} answered={answered} selectedAnswer={selectedAnswer} themeConfig={themeConfig} />
      default:
        return <DefaultChallenge challenge={challenge} onAnswer={handleAnswer} answered={answered} selectedAnswer={selectedAnswer} themeConfig={themeConfig} />
    }
  }

  const getTimerColor = () => {
    if (timeElapsed <= 60) return themeConfig.primary
    if (timeElapsed <= 90) return '#fbbf24'
    return '#ef4444'
  }

  return (
    <div 
      className="relative min-h-screen overflow-hidden"
      style={{ 
        background: `linear-gradient(135deg, ${themeConfig.background} 0%, ${themeConfig.secondary} 100%)`,
        color: themeConfig.text 
      }}
    >
      {/* Animated Background */}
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
              opacity: 0.2,
            }}
            animate={{
              y: [0, -20, 0],
              x: [0, 15, 0],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{
              duration: Math.random() * 4 + 3,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <div className="relative z-10 p-6">
        <div className="flex items-center justify-between mb-6">
          <motion.button
            onClick={() => onViewChange('level-map')}
            className="backdrop-blur-xl rounded-xl px-4 py-2 border border-white/20 flex items-center gap-2"
            style={{ background: themeConfig.glass }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowRight className="w-5 h-5 rotate-180" />
            <span>Exit</span>
          </motion.button>

          <div className="text-center">
            <motion.div
              className="inline-block backdrop-blur-xl rounded-2xl px-6 py-3 border-2"
              style={{
                background: themeConfig.glass,
                borderColor: getTimerColor(),
                boxShadow: `0 0 30px ${getTimerColor()}40`,
              }}
              animate={{
                boxShadow: timeElapsed <= 60 
                  ? [`0 0 30px ${themeConfig.glow}40`, `0 0 50px ${themeConfig.glow}60`, `0 0 30px ${themeConfig.glow}40`]
                  : timeElapsed <= 90
                    ? [`0 0 30px #fbbf2440`, `0 0 50px #fbbf2460`, `0 0 30px #fbbf2440`]
                    : [`0 0 30px #ef444440`, `0 0 50px #ef444460`, `0 0 30px #ef444440`],
              }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <div className="flex items-center gap-3">
                <Clock className="w-6 h-6" style={{ color: getTimerColor() }} />
                <span className="text-3xl font-black" style={{ color: getTimerColor() }}>
                  {formatTime(timeElapsed)}
                </span>
              </div>
            </motion.div>
            <p className="text-sm mt-2 opacity-70">
              {timeElapsed <= 60 ? '🔥 Bonus Time!' : timeElapsed <= 90 ? '⚡ Keep Going!' : '⏱️ Complete for 30 coins'}
            </p>
          </div>

          <motion.button
            onClick={() => setShowHint(!showHint)}
            className="backdrop-blur-xl rounded-xl px-4 py-2 border border-white/20 flex items-center gap-2"
            style={{ background: themeConfig.glass }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Lightbulb className="w-5 h-5" style={{ color: themeConfig.primary }} />
            <span>Hint</span>
          </motion.button>
        </div>

        {/* Level Info */}
        <motion.div
          className="backdrop-blur-2xl rounded-2xl p-6 mb-6 border-2"
          style={{
            background: themeConfig.glass,
            borderColor: themeConfig.primary,
            boxShadow: `0 0 30px ${themeConfig.glow}40`,
          }}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-black mb-1" style={{ color: themeConfig.primary }}>
                Level {level.level}: {level.title}
              </h2>
              <p className="text-sm opacity-70">Class {level.class} • {level.topic}</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-70">Rewards</p>
              <p className="font-bold" style={{ color: themeConfig.primary }}>
                {level.reward.xp} XP • {level.reward.coins} Coins
              </p>
            </div>
          </div>
          
          <div className="mb-4">
            <p className="text-sm font-semibold mb-2 opacity-70">Story</p>
            <p className="text-base opacity-90">{level.story}</p>
          </div>

          <div className="backdrop-blur-xl rounded-xl p-4" style={{ background: `${themeConfig.primary}10` }}>
            <p className="text-sm font-semibold mb-2 opacity-70">Science Concept</p>
            <p className="text-sm opacity-90">{level.science_concept}</p>
          </div>
        </motion.div>

        {/* Hint Panel */}
        <AnimatePresence>
          {showHint && (
            <motion.div
              className="backdrop-blur-2xl rounded-2xl p-4 mb-6 border-2"
              style={{
                background: themeConfig.glass,
                borderColor: themeConfig.primary,
              }}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="flex items-start gap-3">
                <Lightbulb className="w-5 h-5 mt-1 flex-shrink-0" style={{ color: themeConfig.primary }} />
                <p className="text-sm">
                  {(level.challenge as any).twist || 'Think about the science concept explained above. Apply it to solve the challenge!'}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Challenge Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {getChallengeComponent()}
        </motion.div>

        {/* Answer Feedback */}
        <AnimatePresence>
          {answered && (
            <motion.div
              className="fixed inset-0 flex items-center justify-center z-50"
              style={{ background: 'rgba(0,0,0,0.8)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="backdrop-blur-2xl rounded-3xl p-8 text-center border-4"
                style={{
                  background: themeConfig.glass,
                  borderColor: isCorrect ? themeConfig.primary : '#ef4444',
                  boxShadow: isCorrect ? `0 0 50px ${themeConfig.glow}` : '0 0 50px #ef4444',
                }}
                initial={{ scale: 0.5, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.5, y: 50 }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                >
                  {isCorrect ? (
                    <Check className="w-20 h-20 mx-auto mb-4 text-green-500" />
                  ) : (
                    <X className="w-20 h-20 mx-auto mb-4 text-red-500" />
                  )}
                </motion.div>
                <h3 className="text-3xl font-black mb-2">
                  {isCorrect ? 'Correct!' : 'Try Again'}
                </h3>
                <p className="text-lg opacity-80 mb-4">
                  {isCorrect 
                    ? `You earned ${coinsForSeconds(timeElapsed)} coins in ${formatTime(timeElapsed)}!`
                    : 'Review the science concept and try again.'}
                </p>
                {!isCorrect && (
                  <motion.button
                    onClick={() => {
                      setAnswered(false)
                      setSelectedAnswer(null)
                    }}
                    className="px-6 py-3 rounded-xl font-bold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`,
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Try Again
                  </motion.button>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// Challenge Components
function SequenceSortChallenge({ challenge, onAnswer, answered, selectedAnswer, themeConfig }: any) {
  return (
    <div className="backdrop-blur-2xl rounded-2xl p-6 border-2" style={{ background: themeConfig.glass, borderColor: themeConfig.primary }}>
      <h3 className="text-xl font-bold mb-4" style={{ color: themeConfig.primary }}>{challenge.instruction}</h3>
      <div className="space-y-3">
        {challenge.items?.map((item: string, index: number) => (
          <motion.button
            key={index}
            onClick={() => onAnswer(item)}
            disabled={answered}
            className={`w-full p-4 rounded-xl text-left font-semibold border-2 transition-all ${
              selectedAnswer === item ? 'scale-105' : ''
            } ${answered ? 'opacity-50 cursor-not-allowed' : ''}`}
            style={{
              background: selectedAnswer === item ? `${themeConfig.primary}30` : themeConfig.glass,
              borderColor: selectedAnswer === item ? themeConfig.primary : 'rgba(255,255,255,0.2)',
            }}
            whileHover={!answered ? { scale: 1.02 } : {}}
            whileTap={!answered ? { scale: 0.98 } : {}}
          >
            {item}
          </motion.button>
        ))}
      </div>
    </div>
  )
}

function AnglePuzzleChallenge({ challenge, onAnswer, answered, _selectedAnswer, themeConfig }: any) {
  const [inputValue, setInputValue] = useState('')

  return (
    <div className="backdrop-blur-2xl rounded-2xl p-6 border-2" style={{ background: themeConfig.glass, borderColor: themeConfig.primary }}>
      <h3 className="text-xl font-bold mb-4" style={{ color: themeConfig.primary }}>{challenge.instruction}</h3>
      <div className="mb-4">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={answered}
          placeholder="Enter your answer..."
          className="w-full p-4 rounded-xl bg-white/10 border-2 border-white/20 text-white placeholder-white/50 focus:outline-none focus:border-[var(--theme-primary)]"
          style={{ borderColor: themeConfig.primary }}
        />
      </div>
      <motion.button
        onClick={() => onAnswer(inputValue)}
        disabled={answered || !inputValue}
        className="w-full py-4 rounded-xl font-bold text-white"
        style={{
          background: `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`,
          opacity: answered || !inputValue ? 0.5 : 1,
        }}
        whileHover={!answered && inputValue ? { scale: 1.02 } : {}}
        whileTap={!answered && inputValue ? { scale: 0.98 } : {}}
      >
        Submit Answer
      </motion.button>
    </div>
  )
}

function NavigationPuzzleChallenge({ challenge, onAnswer, answered, selectedAnswer, themeConfig }: any) {
  return (
    <div className="backdrop-blur-2xl rounded-2xl p-6 border-2" style={{ background: themeConfig.glass, borderColor: themeConfig.primary }}>
      <h3 className="text-xl font-bold mb-4" style={{ color: themeConfig.primary }}>Navigate through the maze!</h3>
      <p className="mb-4 opacity-80">{challenge.instruction}</p>
      <div className="grid grid-cols-3 gap-3 mb-4">
        {challenge.maze_doors?.map((door: any, _index: number) => (
          <motion.button
            key={door.door}
            onClick={() => onAnswer(door.door)}
            disabled={answered}
            className={`p-4 rounded-xl text-center font-semibold border-2 ${
              selectedAnswer === door.door ? 'scale-105' : ''
            } ${answered ? 'opacity-50 cursor-not-allowed' : ''}`}
            style={{
              background: door.correct ? `${themeConfig.primary}30` : 'rgba(239, 68, 68, 0.2)',
              borderColor: selectedAnswer === door.door ? themeConfig.primary : 'rgba(255,255,255,0.2)',
            }}
            whileHover={!answered ? { scale: 1.05 } : {}}
            whileTap={!answered ? { scale: 0.95 } : {}}
          >
            <div className="text-2xl mb-1">{door.correct ? '✅' : '🚫'}</div>
            <div className="text-sm">{door.door}</div>
            <div className="text-xs opacity-70">{door.substance}</div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

function CityBuilderChallenge({ challenge, onAnswer, answered, selectedAnswer, themeConfig }: any) {
  return (
    <div className="backdrop-blur-2xl rounded-2xl p-6 border-2" style={{ background: themeConfig.glass, borderColor: themeConfig.primary }}>
      <h3 className="text-xl font-bold mb-4" style={{ color: themeConfig.primary }}>{challenge.instruction}</h3>
      <p className="mb-4 opacity-80">Match organelles to their functions and buildings!</p>
      <div className="grid grid-cols-2 gap-3">
        {challenge.organelles?.map((organelle: any, _index: number) => (
          <motion.div
            key={organelle.name}
            className="backdrop-blur-xl rounded-xl p-4 border-2 cursor-pointer"
            style={{
              background: themeConfig.glass,
              borderColor: selectedAnswer === organelle.name ? themeConfig.primary : 'rgba(255,255,255,0.2)',
            }}
            onClick={() => onAnswer(organelle.name)}
            whileHover={!answered ? { scale: 1.02 } : {}}
            whileTap={!answered ? { scale: 0.98 } : {}}
          >
            <div className="font-bold mb-1">{organelle.name}</div>
            <div className="text-sm opacity-70">{organelle.building}</div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function DefaultChallenge({ challenge, onAnswer, answered, _selectedAnswer, themeConfig }: any) {
  return (
    <div className="backdrop-blur-2xl rounded-2xl p-6 border-2" style={{ background: themeConfig.glass, borderColor: themeConfig.primary }}>
      <h3 className="text-xl font-bold mb-4" style={{ color: themeConfig.primary }}>{challenge.instruction}</h3>
      <p className="opacity-80">Complete the challenge to earn rewards!</p>
      <motion.button
        onClick={() => onAnswer('completed')}
        disabled={answered}
        className="mt-4 w-full py-4 rounded-xl font-bold text-white"
        style={{
          background: `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`,
        }}
        whileHover={!answered ? { scale: 1.02 } : {}}
        whileTap={!answered ? { scale: 0.98 } : {}}
      >
        Complete Challenge
      </motion.button>
    </div>
  )
}
