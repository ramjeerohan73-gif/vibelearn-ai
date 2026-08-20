import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, X } from 'lucide-react'

const DIFFICULT_WORDS = [
  'photosynthesis',
  'environment',
  'mitochondria',
  'chlorophyll',
  'perpendicular',
  'coefficient',
  'Renaissance',
  'Parliament',
]

// Levenshtein distance for pronunciation scoring
function levenshteinDistance(str1, str2) {
  const m = str1.length
  const n = str2.length
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))

  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
      }
    }
  }

  return dp[m][n]
}

// Calculate pronunciation score
function calculatePronunciationScore(recognizedText, expectedText) {
  const recognizedWords = recognizedText.toLowerCase().split(/\s+/)
  const expectedWords = expectedText.toLowerCase().split(/\s+/)

  let totalDistance = 0
  let maxLength = 0

  for (let i = 0; i < expectedWords.length; i++) {
    const expectedWord = expectedWords[i]
    const recognizedWord = recognizedWords[i] || ''
    
    const distance = levenshteinDistance(expectedWord, recognizedWord)
    totalDistance += distance
    maxLength += Math.max(expectedWord.length, recognizedWord.length)
  }

  if (maxLength === 0) return 100

  const similarity = 1 - totalDistance / maxLength
  return Math.round(similarity * 100)
}

// Split word into syllables (simplified)
function splitIntoSyllables(word) {
  // Simple syllable splitting - can be enhanced
  const vowels = 'aeiouy'
  const syllables = []
  let currentSyllable = ''

  for (let i = 0; i < word.length; i++) {
    currentSyllable += word[i]
    if (vowels.includes(word[i].toLowerCase()) && i < word.length - 1) {
      syllables.push(currentSyllable)
      currentSyllable = ''
    }
  }
  
  if (currentSyllable) syllables.push(currentSyllable)
  
  return syllables.length > 0 ? syllables : [word]
}

export function PronunciationChecker({ recognizedText, expectedText, onRetry }) {
  const [score, setScore] = useState(100)
  const [showCorrection, setShowCorrection] = useState(false)
  const [currentSyllable, setCurrentSyllable] = useState(0)
  const [syllables, setSyllables] = useState([])
  const [isSpeaking, setIsSpeaking] = useState(false)
  const speechRef = useRef(null)

  useEffect(() => {
    if (recognizedText && expectedText) {
      const newScore = calculatePronunciationScore(recognizedText, expectedText)
      setScore(newScore)
      
      // Check if score is below 75% and word is difficult
      const words = expectedText.split(/\s+/)
      const hasDifficultWord = words.some(w => 
        w.length > 6 && DIFFICULT_WORDS.some(dw => w.toLowerCase().includes(dw.toLowerCase()))
      )
      
      if (newScore < 75 && hasDifficultWord) {
        const difficultWord = words.find(w => 
          w.length > 6 && DIFFICULT_WORDS.some(dw => w.toLowerCase().includes(dw.toLowerCase()))
        )
        if (difficultWord) {
          setSyllables(splitIntoSyllables(difficultWord))
          setShowCorrection(true)
        }
      }
    }
  }, [recognizedText, expectedText])

  const handleSpeakWord = () => {
    if (!syllables.length) return

    setIsSpeaking(true)
    const word = syllables.join('')
    
    const utterance = new SpeechSynthesisUtterance(word)
    utterance.rate = 0.6 // Slow rate for pronunciation
    
    let syllableIndex = 0
    const syllableDuration = (word.length / syllables.length) * 100
    
    utterance.onboundary = (event) => {
      if (event.name === 'word' || event.name === 'sentence') {
        setCurrentSyllable(syllableIndex)
        syllableIndex++
      }
    }
    
    utterance.onend = () => {
      setIsSpeaking(false)
      setCurrentSyllable(syllables.length)
    }
    
    speechRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  const handleRetry = () => {
    setShowCorrection(false)
    setCurrentSyllable(0)
    if (onRetry) onRetry()
  }

  const getScoreColor = () => {
    if (score >= 80) return '#22c55e' // green
    if (score >= 50) return '#eab308' // yellow
    return '#ef4444' // red
  }

  if (!showCorrection) {
    return (
      <div className="relative flex items-center gap-4">
        <div className="relative h-16 w-16">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="3"
            />
            <motion.path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke={getScoreColor()}
              strokeWidth="3"
              strokeDasharray={`${score}, 100`}
              initial={{ strokeDasharray: '0, 100' }}
              animate={{ strokeDasharray: `${score}, 100` }}
              transition={{ duration: 0.5 }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-bold text-white">{score}%</span>
          </div>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Pronunciation Score</p>
          <p className="text-gray-400">{score >= 80 ? 'Excellent!' : score >= 50 ? 'Good' : 'Needs improvement'}</p>
        </div>
      </div>
    )
  }

  return (
    <AnimatePresence>
      {showCorrection && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="absolute right-0 top-0 z-50 w-80 rounded-2xl border border-indigo-500/30 bg-[#0a0a1a]/95 p-6 backdrop-blur-md shadow-2xl"
        >
          <button
            onClick={() => setShowCorrection(false)}
            className="absolute right-4 top-4 rounded-full p-1 text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mb-4 text-center">
            <p className="text-lg font-semibold text-white">Let me show you the correct pronunciation 🎙️</p>
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
            {syllables.map((syllable, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0.5 }}
                animate={{ 
                  opacity: currentSyllable >= index ? 1 : 0.5,
                  color: currentSyllable === index ? '#00f5ff' : '#ffffff',
                  textShadow: currentSyllable === index ? '0 0 10px #00f5ff' : 'none'
                }}
                className="text-2xl font-bold"
              >
                {syllable}
                {index < syllables.length - 1 && ' · '}
              </motion.span>
            ))}
          </div>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSpeakWord}
              disabled={isSpeaking}
              className="flex-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 py-3 font-semibold text-white shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 disabled:opacity-50"
            >
              {isSpeaking ? 'Speaking...' : 'Listen'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRetry}
              className="flex-1 rounded-full border border-purple-500/50 bg-purple-500/20 py-3 font-semibold text-white hover:bg-purple-500/30"
            >
              Try Again 🎙️
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
