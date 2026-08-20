import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useBrainGameTheme } from '../../context/BrainGameThemeContext'
import { Trophy, Medal, Star, Clock, Coin, ArrowRight, Crown, TrendingUp } from '../ui/icons'
import { useAuth } from '../../hooks/useAuth'

type View = 'landing' | 'level-map' | 'gameplay' | 'congratulations' | 'leaderboard'

interface LeaderboardEntry {
  rank: number
  username: string
  totalCoins: number
  levelsCompleted: number
  fastestTime: number
  totalXP: number
  avatar?: string
}

interface BrainGameLeaderboardProps {
  onViewChange: (view: View) => void
}

export function BrainGameLeaderboard({ onViewChange }: BrainGameLeaderboardProps) {
  const { themeConfig } = useBrainGameTheme()
  const { user } = useAuth()
  const [selectedTab, setSelectedTab] = useState<'global' | 'friends'>('global')
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate loading leaderboard data
    const mockData: LeaderboardEntry[] = [
      { rank: 1, username: 'QuantumMaster', totalCoins: 15420, levelsCompleted: 50, fastestTime: 45, totalXP: 5000, avatar: '👑' },
      { rank: 2, username: 'NeonNinja', totalCoins: 14250, levelsCompleted: 48, fastestTime: 52, totalXP: 4800, avatar: '🥈' },
      { rank: 3, username: 'CyberWizard', totalCoins: 13800, levelsCompleted: 47, fastestTime: 58, totalXP: 4700, avatar: '🥉' },
      { rank: 4, username: 'BrainStorm', totalCoins: 12500, levelsCompleted: 45, fastestTime: 62, totalXP: 4500 },
      { rank: 5, username: 'TechTitan', totalCoins: 11800, levelsCompleted: 43, fastestTime: 65, totalXP: 4300 },
      { rank: 6, username: 'LogicLord', totalCoins: 11200, levelsCompleted: 42, fastestTime: 68, totalXP: 4200 },
      { rank: 7, username: 'PuzzlePro', totalCoins: 10500, levelsCompleted: 40, fastestTime: 70, totalXP: 4000 },
      { rank: 8, username: 'ScienceSage', totalCoins: 9800, levelsCompleted: 38, fastestTime: 72, totalXP: 3800 },
      { rank: 9, username: 'MathMagician', totalCoins: 9200, levelsCompleted: 36, fastestTime: 75, totalXP: 3600 },
      { rank: 10, username: 'QuizQueen', totalCoins: 8500, levelsCompleted: 35, fastestTime: 78, totalXP: 3500 },
    ]
    
    // Add current user if not in top 10
    if (user?.displayName && !mockData.find(entry => entry.username === user.displayName)) {
      mockData.push({
        rank: 999,
        username: user.displayName,
        totalCoins: 3500,
        levelsCompleted: 12,
        fastestTime: 85,
        totalXP: 1200,
      })
    }
    
    setLeaderboardData(mockData)
    setLoading(false)
  }, [user])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6" style={{ color: '#ffd700' }} />
    if (rank === 2) return <Medal className="w-6 h-6" style={{ color: '#c0c0c0' }} />
    if (rank === 3) return <Medal className="w-6 h-6" style={{ color: '#cd7f32' }} />
    return <span className="text-lg font-bold" style={{ color: themeConfig.primary }}>#{rank}</span>
  }

  const getRankStyle = (rank: number) => {
    if (rank === 1) return {
      background: `linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 215, 0, 0.05))`,
      borderColor: '#ffd700',
      boxShadow: '0 0 30px rgba(255, 215, 0, 0.4)',
    }
    if (rank === 2) return {
      background: `linear-gradient(135deg, rgba(192, 192, 192, 0.2), rgba(192, 192, 192, 0.05))`,
      borderColor: '#c0c0c0',
      boxShadow: '0 0 20px rgba(192, 192, 192, 0.3)',
    }
    if (rank === 3) return {
      background: `linear-gradient(135deg, rgba(205, 127, 50, 0.2), rgba(205, 127, 50, 0.05))`,
      borderColor: '#cd7f32',
      boxShadow: '0 0 20px rgba(205, 127, 50, 0.3)',
    }
    return {
      background: themeConfig.glass,
      borderColor: 'rgba(255,255,255,0.1)',
      boxShadow: 'none',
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
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 40 }).map((_, i) => (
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
              y: [0, -25, 0],
              x: [0, 18, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: Math.random() * 5 + 4,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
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
            Leaderboard
          </motion.h1>

          <div className="w-24" />
        </div>

        {/* Tab Selector */}
        <div className="flex gap-2 mb-8">
          <motion.button
            onClick={() => setSelectedTab('global')}
            className={`flex-1 py-3 rounded-xl font-bold transition-all ${
              selectedTab === 'global' ? '' : 'opacity-60'
            }`}
            style={{
              background: selectedTab === 'global' 
                ? `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`
                : themeConfig.glass,
              borderColor: selectedTab === 'global' ? themeConfig.primary : 'rgba(255,255,255,0.2)',
              borderWidth: '2px',
              color: selectedTab === 'global' ? '#ffffff' : themeConfig.text,
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="flex items-center justify-center gap-2">
              <Trophy className="w-5 h-5" />
              Global
            </span>
          </motion.button>
          <motion.button
            onClick={() => setSelectedTab('friends')}
            className={`flex-1 py-3 rounded-xl font-bold transition-all ${
              selectedTab === 'friends' ? '' : 'opacity-60'
            }`}
            style={{
              background: selectedTab === 'friends' 
                ? `linear-gradient(135deg, ${themeConfig.primary}, ${themeConfig.secondary})`
                : themeConfig.glass,
              borderColor: selectedTab === 'friends' ? themeConfig.primary : 'rgba(255,255,255,0.2)',
              borderWidth: '2px',
              color: selectedTab === 'friends' ? '#ffffff' : themeConfig.text,
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="flex items-center justify-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Friends
            </span>
          </motion.button>
        </div>

        {/* Leaderboard Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <motion.div
              className="w-12 h-12 rounded-full border-4"
              style={{ 
                borderColor: themeConfig.primary,
                borderTopColor: 'transparent',
              }}
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          </div>
        ) : (
          <div className="space-y-3">
            {leaderboardData.map((entry, index) => (
              <motion.div
                key={entry.rank}
                className="backdrop-blur-xl rounded-2xl p-4 border-2"
                style={getRankStyle(entry.rank)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02, x: 5 }}
              >
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <div className="w-12 h-12 flex items-center justify-center">
                    {getRankIcon(entry.rank)}
                  </div>

                  {/* Avatar & Username */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {entry.avatar && <span className="text-2xl">{entry.avatar}</span>}
                      <p className="font-bold text-lg">{entry.username}</p>
                      {entry.username === user?.displayName && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: `${themeConfig.primary}30`, color: themeConfig.primary }}>
                          YOU
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex gap-6 text-right">
                    <div>
                      <p className="text-xs opacity-70">Coins</p>
                      <p className="font-bold flex items-center gap-1" style={{ color: themeConfig.primary }}>
                        <Coin className="w-4 h-4" />
                        {entry.totalCoins.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs opacity-70">Levels</p>
                      <p className="font-bold">{entry.levelsCompleted}</p>
                    </div>
                    <div>
                      <p className="text-xs opacity-70">Best Time</p>
                      <p className="font-bold flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatTime(entry.fastestTime)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs opacity-70">XP</p>
                      <p className="font-bold flex items-center gap-1" style={{ color: themeConfig.primary }}>
                        <Star className="w-4 h-4" />
                        {entry.totalXP.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Your Position (if not in top 10) */}
        {!loading && user?.displayName && !leaderboardData.slice(0, 10).find(entry => entry.username === user.displayName) && (
          <motion.div
            className="fixed bottom-6 left-6 right-6 backdrop-blur-xl rounded-2xl p-4 border-2"
            style={{
              background: themeConfig.glass,
              borderColor: themeConfig.primary,
              boxShadow: `0 0 30px ${themeConfig.glow}`,
            }}
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 flex items-center justify-center">
                  <span className="text-lg font-bold" style={{ color: themeConfig.primary }}>
                    #{leaderboardData.find(entry => entry.username === user.displayName)?.rank || 'N/A'}
                  </span>
                </div>
                <div>
                  <p className="font-bold">{user.displayName}</p>
                  <p className="text-sm opacity-70">Your Position</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="text-right">
                  <p className="text-xs opacity-70">Coins</p>
                  <p className="font-bold" style={{ color: themeConfig.primary }}>
                    {leaderboardData.find(entry => entry.username === user.displayName)?.totalCoins || 0}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-70">Levels</p>
                  <p className="font-bold">
                    {leaderboardData.find(entry => entry.username === user.displayName)?.levelsCompleted || 0}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
