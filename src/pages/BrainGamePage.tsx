import { useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { BrainGameThemeProvider } from '../context/BrainGameThemeContext'
import {
  emptyBrainGameProgress,
  loadBrainGameLevels,
  loadBrainGameProgress,
  saveBrainGameProgress,
  type BrainGameLevel,
  type BrainGameProgress,
} from '../services/brainGameService'
import { BrainGameLanding } from '../components/brain-game/BrainGameLanding'
import { BrainGameLevelMap } from '../components/brain-game/BrainGameLevelMap'
import { BrainGameGameplay } from '../components/brain-game/BrainGameGameplay'
import { BrainGameCongratulations } from '../components/brain-game/BrainGameCongratulations'
import { BrainGameLeaderboard } from '../components/brain-game/BrainGameLeaderboard'
import { BrainGameThemeSelector } from '../components/brain-game/BrainGameThemeSelector'

type View = 'landing' | 'level-map' | 'gameplay' | 'congratulations' | 'leaderboard'

function BrainGamePageContent() {
  const { firebaseUid } = useAuth()
  const [levels, setLevels] = useState<BrainGameLevel[]>([])
  const [progress, setProgress] = useState<BrainGameProgress>(emptyBrainGameProgress)
  const [currentView, setCurrentView] = useState<View>('landing')
  const [activeLevel, setActiveLevel] = useState<BrainGameLevel | null>(null)
  const [completionData, setCompletionData] = useState<{ level: number; timeTaken: number; coinsEarned: number; xpEarned: number; stars: number } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    void loadBrainGameLevels().then(setLevels).catch((err: unknown) => setError(err instanceof Error ? err.message : 'Unable to load game data.'))
    void loadBrainGameProgress(firebaseUid).then(setProgress)
  }, [firebaseUid])

  const handleViewChange = (view: View) => {
    setCurrentView(view)
  }

  const handleLevelSelect = (level: BrainGameLevel) => {
    setActiveLevel(level)
  }

  const handleLevelComplete = async (timeTaken: number, coinsEarned: number, xpEarned: number, stars: number) => {
    if (!activeLevel) return

    const key = String(activeLevel.level)
    const alreadyDone = Boolean(progress.completedLevels[key])
    
    const nextProgress = alreadyDone ? progress : {
      currentLevel: Math.min(50, Math.max(progress.currentLevel, activeLevel.level + 1)),
      coins: progress.coins + coinsEarned,
      totalXP: progress.totalXP + xpEarned,
      completedLevels: {
        ...progress.completedLevels,
        [key]: { 
          coins: coinsEarned, 
          points: xpEarned, 
          completionTime: timeTaken, 
          completedAt: new Date().toISOString(),
          stars,
        },
      },
      badges: alreadyDone ? progress.badges : [...progress.badges, activeLevel.reward.badge],
    }

    setProgress(nextProgress)
    await saveBrainGameProgress(firebaseUid, nextProgress)

    setCompletionData({
      level: activeLevel.level,
      timeTaken,
      coinsEarned,
      xpEarned,
      stars,
    })

    setActiveLevel(null)
    setCurrentView('congratulations')
  }

  const _handlePlayNow = () => {
    const currentLevel = levels.find((level) => level.level === progress.currentLevel) ?? levels[0] ?? null
    if (currentLevel) {
      setActiveLevel(currentLevel)
      setCurrentView('gameplay')
    }
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Error Loading Game</h1>
          <p className="opacity-70">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen">
      <AnimatePresence mode="wait">
        {currentView === 'landing' && (
          <BrainGameLanding key="landing" onViewChange={handleViewChange} />
        )}
        {currentView === 'level-map' && (
          <BrainGameLevelMap 
            key="level-map"
            levels={levels}
            progress={progress}
            onViewChange={handleViewChange}
            onLevelSelect={handleLevelSelect}
          />
        )}
        {currentView === 'gameplay' && activeLevel && (
          <BrainGameGameplay
            key="gameplay"
            level={activeLevel}
            progress={progress}
            onViewChange={handleViewChange}
            onLevelComplete={handleLevelComplete}
          />
        )}
        {currentView === 'congratulations' && completionData && (
          <BrainGameCongratulations
            key="congratulations"
            level={completionData.level}
            timeTaken={completionData.timeTaken}
            coinsEarned={completionData.coinsEarned}
            xpEarned={completionData.xpEarned}
            stars={completionData.stars}
            onViewChange={handleViewChange}
          />
        )}
        {currentView === 'leaderboard' && (
          <BrainGameLeaderboard key="leaderboard" onViewChange={handleViewChange} />
        )}
      </AnimatePresence>

      {/* Theme Selector - Always visible */}
      <BrainGameThemeSelector />
    </div>
  )
}

export function BrainGamePage() {
  return (
    <BrainGameThemeProvider>
      <BrainGamePageContent />
    </BrainGameThemeProvider>
  )
}
