import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, Send, Bell, Flame, Diamond, Brain, BookOpen, Atom, Sigma, Beaker, Laptop, FileText, Lightbulb, Map, HelpCircle, MessageSquare, Volume2, TrendingUp, Award, Zap, ChevronRight, X, Play, Pause } from 'lucide-react'
import { PronunciationChecker } from '../components/PronunciationChecker'
import { getAIResponse, preloadStudyData } from '../utils/aiResponseEngine'
import { getSettings, getVoiceProfile, getSpeakingRate, getPersonalityPrefix, getFontSize, getLanguage, getMicrophoneMode, isDarkMode } from '../utils/settingsManager'

export default function AiTutorPage() {
  const [avatarGender, setAvatarGender] = useState('male')
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [conversation, setConversation] = useState([
    { role: 'ai', message: 'What is Newton\'s First Law?' },
    { role: 'user', message: 'Can you give a real life example?' },
    { role: 'ai', message: 'Sure! When you\'re in a moving car and it suddenly stops, your body tends to keep moving forward. That\'s inertia!' }
  ])
  const [inputText, setInputText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [pronunciationScore, setPronunciationScore] = useState(null)
  const [showPronunciation, setShowPronunciation] = useState(false)
  const [selectedMode, setSelectedMode] = useState('voice')
  const [streak, setStreak] = useState(23)
  const [aiPoints, setAiPoints] = useState(1280)
  const [userName, setUserName] = useState('Arham Khan')
  const [userGrade, setUserGrade] = useState('Grade 12')
  
  const recognitionRef = useRef(null)
  const synthRef = useRef(window.speechSynthesis)

  useEffect(() => {
    // Get gender from URL
    const params = new URLSearchParams(window.location.search)
    const gender = params.get('gender') || 'male'
    setAvatarGender(gender)

    // Preload study data
    preloadStudyData()

    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = getMicrophoneMode() === 'always-listening'
      recognitionRef.current.interimResults = true
      recognitionRef.current.lang = getLanguage()

      recognitionRef.current.onresult = (event) => {
        let interimTranscript = ''
        let finalTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            interimTranscript += transcript
          }
        }

        setTranscript(finalTranscript || interimTranscript)

        if (finalTranscript) {
          handleUserMessage(finalTranscript)
        }
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
        if (getMicrophoneMode() === 'always-listening') {
          recognitionRef.current.start()
        }
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  const handleMicClick = () => {
    if (!recognitionRef.current) return

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const handleUserMessage = async (message) => {
    setConversation(prev => [...prev, { role: 'user', message }])
    setIsTyping(true)

    try {
      const response = await getAIResponse(message)
      setIsTyping(false)

      setConversation(prev => [...prev, { 
        role: 'ai', 
        message: response.answer,
        source: response.source
      }])

      // Speak the response
      speakResponse(response.answer)

      // Update pronunciation checker
      setPronunciationScore(message)
      setShowPronunciation(true)
    } catch (error) {
      setIsTyping(false)
      console.error('Error getting AI response:', error)
    }
  }

  const speakResponse = (text) => {
    if (!synthRef.current) return

    const utterance = new SpeechSynthesisUtterance(text)
    const voiceProfile = getVoiceProfile()
    const speakingRate = getSpeakingRate()

    utterance.pitch = voiceProfile.pitch
    utterance.rate = speakingRate
    utterance.lang = getLanguage()

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)

    synthRef.current.speak(utterance)
  }

  const handleSendMessage = () => {
    if (inputText.trim()) {
      handleUserMessage(inputText)
      setInputText('')
    }
  }

  const handleSuggestionClick = (suggestion) => {
    handleUserMessage(suggestion)
  }

  const getAvatarGradient = () => {
    return avatarGender === 'male' 
      ? 'from-blue-400 via-cyan-400 to-blue-500'
      : 'from-purple-400 via-pink-400 to-purple-500'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050510] via-[#0d0d2b] to-[#050510] text-white overflow-hidden">
      {/* Background particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMwMDAwMDAiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yIDItNCAyLTRzLTItMi0yLTJjMCAwIDItMiAyLTJzMiAyIDIgMiAwIDAtMiAyLTIgMiAwIDAgMiAyIDIgMiAwIDAtMiAyLTIgMiAwIDAgMiAyIDIgMnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-20"></div>
      </div>

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-black/20 backdrop-blur-md px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500"></div>
            <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">AI Voice Tutor</span>
          </div>
          <span className="text-sm text-gray-400">Next-Gen Learning. Powered by AI.</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-full border border-cyan-500/50 px-3 py-1 text-xs font-semibold text-cyan-400">
            AI Model 5.0 Advanced
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">2050</div>
            <div className="text-xs text-gray-400">AI LEARNING ERA</div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-500" />
            <span className="font-semibold">Streak {streak} Days</span>
          </div>
          <div className="flex items-center gap-2">
            <Diamond className="h-5 w-5 text-cyan-400" />
            <span className="font-semibold">{aiPoints} AI Points</span>
          </div>
          <Bell className="h-5 w-5 text-gray-400 cursor-pointer hover:text-white" />
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500"></div>
            <div>
              <div className="font-semibold">{userName}</div>
              <div className="text-xs text-gray-400">{userGrade}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex h-[calc(100vh-8rem)]">
        {/* Animated Wave Background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -100, 0],
                opacity: [0.1, 0.3, 0.1],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                delay: i * 1.5,
                ease: 'easeInOut'
              }}
              className="absolute left-0 right-0 h-32 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-cyan-500/10 blur-3xl"
              style={{ top: `${20 + i * 15}%` }}
            />
          ))}
        </div>

        {/* Center Panel */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Mode Pills */}
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [8, 20, 8] }}
                    transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                    className="w-1 rounded-full bg-cyan-400"
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-cyan-400">Voice Mode — Active</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2">
              <span className="text-lg">😊</span>
              <span className="text-sm font-semibold text-purple-400">AI Emotion — Engaged</span>
            </div>
          </div>

          {/* Avatar Display */}
          <div className="relative mb-8 text-center">
            {/* Animated waves around avatar */}
            <div className="absolute inset-0 flex items-center justify-center">
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    scale: [1, 2, 1],
                    opacity: [0.5, 0, 0.5],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: i * 1,
                  }}
                  className={`absolute h-64 w-64 rounded-full bg-gradient-to-r ${getAvatarGradient()} blur-3xl`}
                />
              ))}
            </div>
            
            <motion.h1
              className={`relative text-7xl font-black bg-gradient-to-r ${getAvatarGradient()} bg-clip-text text-transparent`}
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              AVATAR
            </motion.h1>
            <div className="relative mt-2 text-2xl font-bold text-white">AI Tutor</div>
            <div className="relative text-gray-400">Your Personal AI Learning Partner</div>

            {/* Pronunciation Checker */}
            {showPronunciation && (
              <div className="absolute right-0 top-0">
                <PronunciationChecker
                  recognizedText={pronunciationScore}
                  expectedText={pronunciationScore}
                  onRetry={() => setShowPronunciation(false)}
                />
              </div>
            )}
          </div>

          {/* Floating Elements */}
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [10, 25, 10] }}
                    transition={{ duration: 0.4, repeat: Infinity, delay: i * 0.08 }}
                    className="w-1.5 rounded-full bg-cyan-400"
                  />
                ))}
              </div>
              <span className="text-sm text-gray-400">Listening...</span>
            </div>
            <div className="flex items-center gap-2">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Brain className="h-5 w-5 text-purple-400" />
              </motion.div>
              <span className="text-sm text-gray-400">Understanding Your Question</span>
            </div>
          </div>

          {/* Mic Button */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              {/* Multiple animated wave rings */}
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    scale: [1, 2.5, 1],
                    opacity: [0.6, 0, 0.6],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.5,
                  }}
                  className={`absolute inset-0 rounded-full bg-gradient-to-r ${getAvatarGradient()} blur-xl`}
                />
              ))}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleMicClick}
                className={`relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-r ${getAvatarGradient()} text-white shadow-lg shadow-cyan-500/50 ${isListening ? 'animate-pulse' : ''}`}
              >
                <Mic className="h-10 w-10" />
              </motion.button>
            </div>
          </div>
          <div className="mb-8 text-center text-sm text-gray-400">Tap or Hold to Speak</div>

          {/* Mode Toggle */}
          <div className="mb-6 flex justify-center gap-2">
            {['Voice Chat', 'Text Chat', 'Hybrid Mode'].map((mode, i) => (
              <button
                key={i}
                onClick={() => setSelectedMode(mode.toLowerCase().replace(' ', '-'))}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  selectedMode === mode.toLowerCase().replace(' ', '-')
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Bottom Cards */}
          <div className="grid grid-cols-3 gap-4">
            {/* Live Conversation */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <div className="mb-3 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></div>
                <span className="text-sm font-semibold">Live Conversation</span>
              </div>
              <div className="mb-3 h-48 space-y-2 overflow-y-auto">
                {conversation.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-2 text-sm ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
                          : 'border border-cyan-500/30 bg-white/5 text-gray-300'
                      }`}
                    >
                      {msg.message}
                      {msg.source && <div className="mt-1 text-xs text-cyan-400">{msg.source}</div>}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex gap-1">
                    {[1, 2, 3].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                        className="h-2 w-2 rounded-full bg-cyan-400"
                      />
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask anything..."
                  className="flex-1 rounded-full bg-white/10 px-4 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <button
                  onClick={handleSendMessage}
                  className="rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 p-2 text-white"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Smart Suggestions */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <h3 className="mb-3 font-semibold">Smart Suggestions</h3>
              <div className="space-y-2">
                {[
                  'Explain Photosynthesis',
                  'Solve: ∫(x²+3x) dx',
                  'How do rockets work?',
                  'Tips to improve memory'
                ].map((suggestion, i) => (
                  <button
                    key={i}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full rounded-lg bg-white/5 p-2 text-left text-sm text-gray-300 hover:bg-white/10 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              <button className="mt-3 w-full text-center text-xs text-cyan-400 hover:underline">
                More Suggestions
              </button>
            </div>

            {/* Voice Visualizer */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <div className="mb-3 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></div>
                <span className="text-sm font-semibold">Voice Visualizer</span>
              </div>
              <div className="mb-3 flex items-end justify-center gap-1 h-32">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [10, isSpeaking ? 60 : 20, 10] }}
                    transition={{ duration: 0.3, repeat: Infinity, delay: i * 0.05 }}
                    className="w-2 rounded-full bg-gradient-to-t from-cyan-500 to-purple-500"
                  />
                ))}
              </div>
              <div className="text-center text-xs text-gray-400">
                {isSpeaking ? 'AI is speaking...' : 'Ready to listen'}
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-80 space-y-4 overflow-y-auto border-l border-white/10 bg-black/20 p-4 backdrop-blur-md">
          {/* Live Progress */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold">Live Progress</h3>
              <select className="rounded bg-white/10 px-2 py-1 text-xs text-gray-400">
                <option>This Week</option>
                <option>This Month</option>
              </select>
            </div>
            <div className="mb-4 flex justify-center">
              <div className="relative h-32 w-32">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="url(#gradient)"
                    strokeWidth="3"
                    strokeDasharray="82, 100"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#00f5ff" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold">82%</span>
                  <span className="text-xs text-gray-400">Overall</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-lg bg-white/5 p-2">
                <div className="text-lg font-bold text-cyan-400">18</div>
                <div className="text-xs text-gray-400">Lessons</div>
              </div>
              <div className="rounded-lg bg-white/5 p-2">
                <div className="text-lg font-bold text-purple-400">12</div>
                <div className="text-xs text-gray-400">Quizzes</div>
              </div>
              <div className="rounded-lg bg-white/5 p-2">
                <div className="text-lg font-bold text-green-400">12.4h</div>
                <div className="text-xs text-gray-400">Study Time</div>
              </div>
              <div className="rounded-lg bg-white/5 p-2">
                <div className="text-lg font-bold text-orange-400">91%</div>
                <div className="text-xs text-gray-400">Avg Score</div>
              </div>
            </div>
          </div>

          {/* Performance Graph */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold">Performance Graph</h3>
              <select className="rounded bg-white/10 px-2 py-1 text-xs text-gray-400">
                <option>This Week</option>
                <option>This Month</option>
              </select>
            </div>
            <div className="flex items-end justify-between gap-1 h-32">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => {
                const heights = [60, 75, 45, 80, 70, 90, 85]
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: heights[i] }}
                      transition={{ duration: 0.5, delay: i * 0.1 }}
                      className="w-full rounded-t bg-gradient-to-t from-cyan-500 to-purple-500"
                    />
                    <span className="text-xs text-gray-400">{day}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* AI Feedback */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
            <div className="mb-3 flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-400" />
              <h3 className="font-bold">AI Feedback</h3>
            </div>
            <p className="mb-2 text-sm text-gray-300">
              Wow! Your understanding of Physics has improved by 18% 🚀 You're in the top 5% of Grade 12 students!
            </p>
            <button className="text-xs text-cyan-400 hover:underline">See All</button>
          </div>

          {/* Leaderboard */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold">Leaderboard</h3>
              <select className="rounded bg-white/10 px-2 py-1 text-xs text-gray-400">
                <option>This Month</option>
                <option>All Time</option>
              </select>
            </div>
            <div className="space-y-2">
              {[
                { rank: 1, name: 'Sarah K.', score: 98 },
                { rank: 2, name: 'Mike R.', score: 95 },
                { rank: 3, name: 'Emma L.', score: 92 },
                { rank: 4, name: 'James T.', score: 89 },
                { rank: 5, name: 'You', score: 82 }
              ].map((student, i) => (
                <div key={i} className={`flex items-center gap-3 rounded-lg p-2 ${student.rank === 5 ? 'bg-cyan-500/20' : ''}`}>
                  <span className={`w-6 text-center font-bold ${student.rank <= 3 ? 'text-yellow-400' : 'text-gray-400'}`}>
                    {student.rank}
                  </span>
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500"></div>
                  <span className="flex-1 text-sm">{student.name}</span>
                  <span className="text-sm font-semibold text-cyan-400">{student.score}%</span>
                </div>
              ))}
            </div>
            <button className="mt-3 w-full rounded-full border border-cyan-500/50 bg-cyan-500/20 py-2 text-sm font-semibold text-cyan-400 hover:bg-cyan-500/30">
              View Full Leaderboard
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Ticker */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-white/10 bg-black/40 backdrop-blur-md py-2">
        <motion.div
          animate={{ x: [0, -1000] }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          className="whitespace-nowrap text-sm text-gray-400"
        >
          The future belongs to those who learn more and adapt faster. – AI Tutor 5.0
          {' '.repeat(20)}
          The future belongs to those who learn more and adapt faster. – AI Tutor 5.0
          {' '.repeat(20)}
          The future belongs to those who learn more and adapt faster. – AI Tutor 5.0
        </motion.div>
      </div>
    </div>
  )
}


