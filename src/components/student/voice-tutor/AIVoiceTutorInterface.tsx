import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { 
  Mic, Flame, Diamond, Bell, User, Calendar, Clock, 
  Brain, MessageSquare, BarChart3, TrendingUp, 
  ChevronLeft, ChevronRight, Zap, BookOpen, 
  Award, Timer, Target, Send, MoreHorizontal, HelpCircle
} from 'lucide-react'
import { getSpeechToTextService, type SpeechRecognitionResult } from '../../../services/speechToTextService'
import { getTextToSpeechService, type TextToSpeechConfig } from '../../../services/textToSpeechService'
import { getVoiceTutorApiService, type VoiceTutorSession } from '../../../services/voiceTutorApiService'
import { AudioWaveform } from './AudioWaveform'
import { ActiveFeatureChips } from './ActiveFeatureChips'

interface AIVoiceTutorInterfaceProps {
  isOpen: boolean
  onClose: () => void
  avatarGender: 'male' | 'female' | null
}

export function AIVoiceTutorInterface({ isOpen, onClose, avatarGender }: AIVoiceTutorInterfaceProps) {
  const [isListening, setIsListening] = useState(false)
  const [selectedMode, setSelectedMode] = useState('Voice Chat')
  
  // Voice tutor state
  const [session, setSession] = useState<VoiceTutorSession | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isAiSpeaking, setIsAiSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [aiResponse, setAiResponse] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [pendingTranscript, setPendingTranscript] = useState('')
  
  // Recovery mode state (temporary, not persisted)
  const [isRecoveryMode, setIsRecoveryMode] = useState(false)
  const [lastAiResponse, setLastAiResponse] = useState('')
  const [lastStudentQuestion, setLastStudentQuestion] = useState('')
  
  // Service refs
  const speechToTextService = useRef(getSpeechToTextService())
  const textToSpeechService = useRef(getTextToSpeechService())
  const voiceTutorApiService = useRef(getVoiceTutorApiService())
  
  // Initialize speech recognition
  useEffect(() => {
    const sttService = speechToTextService.current
    
    if (!sttService.isBrowserSupported()) {
      setErrorMessage('Speech recognition is not supported in your browser. Please use Chrome or Edge.')
      return
    }
    
    const config = {
      language: 'en-US',
      continuous: false,
      interimResults: true,
      maxAlternatives: 1
    }
    
    sttService.initialize(config)
    
    const unsubscribeResult = sttService.onResult((result: SpeechRecognitionResult) => {
      setTranscript(result.transcript)
      setPendingTranscript(result.transcript)
    })
    
    const unsubscribeError = sttService.onError((error: Error) => {
      console.error('Speech recognition error:', error)
      setErrorMessage(`Speech recognition error: ${error.message}`)
      setIsListening(false)
    })
    
    const unsubscribeState = sttService.onStateChange((state) => {
      if (state === 'idle' && isListening) {
        // Speech recognition finished, process the transcript
        setIsListening(false)
        if (pendingTranscript.trim()) {
          void processTranscript(pendingTranscript)
        }
      }
    })
    
    return () => {
      unsubscribeResult()
      unsubscribeError()
      unsubscribeState()
      sttService.dispose()
    }
  }, [isListening, pendingTranscript])
  
  // Start voice tutor session on mount
  useEffect(() => {
    if (isOpen && !session) {
      void startVoiceTutorSession()
    }
    
    return () => {
      if (session) {
        void endVoiceTutorSession()
      }
    }
  }, [isOpen])
  
  const startVoiceTutorSession = async () => {
    try {
      const newSession = await voiceTutorApiService.current.startSession()
      if (newSession) {
        setSession(newSession)
        setErrorMessage('')
      } else {
        setErrorMessage('Failed to start voice tutor session. Please try again.')
      }
    } catch (error) {
      console.error('Error starting session:', error)
      setErrorMessage('Failed to start voice tutor session. Please try again.')
    }
  }
  
  const endVoiceTutorSession = async () => {
    if (session) {
      await voiceTutorApiService.current.endSession(session.sessionId)
      setSession(null)
    }
  }
  
  const toggleListening = async () => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }
  
  const startListening = () => {
    setErrorMessage('')
    setTranscript('')
    
    if (!speechToTextService.current.isBrowserSupported()) {
      setErrorMessage('Speech recognition is not supported in your browser.')
      return
    }
    
    speechToTextService.current.start()
    setIsListening(true)
  }
  
  const stopListening = () => {
    speechToTextService.current.stop()
    setIsListening(false)
  }
  
  const processTranscript = async (text: string) => {
    if (!session || !text.trim()) return
    
    setIsProcessing(true)
    setErrorMessage('')
    
    try {
      // Get active features from localStorage
      let activeFeatures: any[] = []
      try {
        const savedFeatures = localStorage.getItem('activeVoiceTutorFeatures')
        if (savedFeatures) {
          activeFeatures = JSON.parse(savedFeatures)
        }
      } catch (error) {
        console.error('Failed to load active features:', error)
      }
      
      // Get voice tutor settings from localStorage
      let voiceTutorSettings: any = {
        voiceGender: 'auto',
        personalityMode: 'friend',
        speechSpeed: 'normal',
        teachingStyle: 'guided'
      }
      try {
        const savedSettings = localStorage.getItem('voiceTutorSettings')
        if (savedSettings) {
          voiceTutorSettings = JSON.parse(savedSettings)
        }
      } catch (error) {
        console.error('Failed to load voice tutor settings:', error)
      }
      
      // Map speech speed to voice rate
      const speechSpeedMap: Record<string, number> = {
        slow: 0.85,
        normal: 1.0,
        fast: 1.15
      }
      const voiceRate = speechSpeedMap[voiceTutorSettings.speechSpeed] || 1.0
      
      // Map personality mode to backend personality
      const personalityMap: Record<string, string> = {
        friend: 'friend',
        teacher: 'teacher',
        exam_coach: 'exam_coach'
      }
      const personality = personalityMap[voiceTutorSettings.personalityMode] || 'friend'
      
      // Map voice gender
      const voiceGender = voiceTutorSettings.voiceGender === 'auto' ? null : voiceTutorSettings.voiceGender
      
      const response = await voiceTutorApiService.current.processTurn({
        sessionId: session.sessionId,
        transcript: text,
        settings: {
          voiceGender: voiceGender || avatarGender || 'male',
          language: 'en-US',
          personality: personality,
          voiceRate: voiceRate,
          voicePitch: 1,
          teachingStyle: voiceTutorSettings.teachingStyle,
          activeFeatures
        }
      })
      
      if (response) {
        setAiResponse(response.response)
        await speakResponse(response.response, response.voiceSettings)
      } else {
        setErrorMessage('Failed to get AI response. Please try again.')
      }
    } catch (error) {
      console.error('Error processing transcript:', error)
      setErrorMessage('Failed to process your speech. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }
  
  const speakResponse = async (text: string, voiceSettings?: any) => {
    if (!text) return
    
    setIsAiSpeaking(true)
    setAiResponse(text)
    
    // Get voice tutor settings for voice rate
    let voiceTutorSettings: any = {
      speechSpeed: 'normal'
    }
    try {
      const savedSettings = localStorage.getItem('voiceTutorSettings')
      if (savedSettings) {
        voiceTutorSettings = JSON.parse(savedSettings)
      }
    } catch (error) {
      console.error('Failed to load voice tutor settings:', error)
    }
    
    // Map speech speed to voice rate
    const speechSpeedMap: Record<string, number> = {
      slow: 0.85,
      normal: 1.0,
      fast: 1.15
    }
    const voiceRate = speechSpeedMap[voiceTutorSettings.speechSpeed] || 1.0
    
    const config: TextToSpeechConfig = {
      voice: null,
      rate: voiceSettings?.rate || voiceRate,
      pitch: voiceSettings?.pitch || 1,
      volume: 1,
      language: 'en-US',
      gender: voiceSettings?.gender || (avatarGender || 'male')
    }
    
    textToSpeechService.current.speak(
      text,
      config,
      () => {
        // onStart
      },
      () => {
        // onEnd
        setIsAiSpeaking(false)
        // Exit recovery mode after explanation completes
        if (isRecoveryMode) {
          setIsRecoveryMode(false)
        }
      }
    )
  }

  const handleImStuck = async () => {
    // Stop TTS immediately
    textToSpeechService.current.cancel()
    setIsAiSpeaking(false)
    
    // Store current context for recovery
    setLastAiResponse(aiResponse)
    setLastStudentQuestion(transcript)
    
    // Enter recovery mode
    setIsRecoveryMode(true)
    
    // Generate recovery response from backend
    if (session && lastStudentQuestion) {
      setIsProcessing(true)
      try {
        const response = await voiceTutorApiService.current.processTurn({
          sessionId: session.sessionId,
          transcript: lastStudentQuestion,
          settings: {
            voiceGender: avatarGender || 'male',
            language: 'en-US',
            personality: 'friend',
            voiceRate: 0.85, // Slower for recovery
            voicePitch: 1,
            teachingStyle: 'guided',
            activeFeatures: [],
            recoveryMode: true, // Signal backend to use simpler explanation
            previousAiResponse: aiResponse, // Pass previous AI explanation
            previousStudentQuestion: transcript // Pass student's original question
          }
        })
        
        if (response) {
          setAiResponse(response.response)
          await speakResponse(response.response, { rate: 0.85, pitch: 1, gender: avatarGender || 'male' })
        }
      } catch (error) {
        console.error('Error in recovery mode:', error)
        setErrorMessage('Failed to provide simpler explanation. Please try again.')
      } finally {
        setIsProcessing(false)
      }
    }
  }

  const performanceData = [
    { day: 'Mon', score: 65 },
    { day: 'Tue', score: 72 },
    { day: 'Wed', score: 68 },
    { day: 'Thu', score: 85 },
    { day: 'Fri', score: 78 },
    { day: 'Sat', score: 92 },
    { day: 'Sun', score: 88 },
  ]

  const classes = [
    { subject: 'Physics', icon: '⚛️', time: '03:00 AM', duration: '45 min' },
    { subject: 'English Literature', icon: '📚', time: '11:00 AM', duration: '45 min' },
    { subject: 'Calculus', icon: '📐', time: '02:00 PM', duration: '45 min' },
  ]

  const suggestions = [
    { icon: '🌱', text: 'Explain Photosynthesis' },
    { icon: '🧮', text: 'Solve: ∫(x²+3x)dx' },
    { icon: '🚀', text: 'How do rockets work?' },
    { icon: '🧠', text: 'Tips to improve memory' },
  ]

  const chatMessages = [
    { sender: 'AI Tutor', message: 'Newton\'s First Law states that an object at rest stays at rest, and an object in motion stays in motion unless acted upon by an external force.', time: '10:30 AM' },
    { sender: 'You', message: 'Can you explain inertia in simple terms?', time: '10:31 AM' },
    { sender: 'AI Tutor', message: 'Inertia is the tendency of objects to resist changes in motion. Think of it as an object\'s "laziness" - it wants to keep doing what it\'s already doing!', time: '10:31 AM' },
    ...(transcript ? [{ sender: 'You', message: transcript, time: new Date().toLocaleTimeString() }] : []),
    ...(aiResponse ? [{ sender: 'AI Tutor', message: aiResponse, time: new Date().toLocaleTimeString() }] : []),
  ]

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-[#05071A] text-white font-sans"
        style={{ height: '100vh', overflow: 'hidden' }}
      >
        {/* Header Bar */}
        <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-6 py-4 bg-[#05071A]/80 backdrop-blur-md border-b border-[rgba(0,212,255,0.2)]">
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-full bg-gradient-to-r from-[#00D4FF]/20 to-[#A855F7]/20 border border-[#00D4FF]/40 text-sm font-semibold text-[#00D4FF]">
              AI Model 5.0 — Advanced
            </div>
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-black bg-gradient-to-r from-[#00D4FF] via-[#A855F7] to-[#00FFB3] bg-clip-text text-transparent">
              2050 / AI LEARNING ERA
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-orange-400">
              <Flame className="w-5 h-5" />
              <span className="font-semibold">23 Days</span>
            </div>
            <div className="flex items-center gap-2 text-cyan-400">
              <Diamond className="w-5 h-5" />
              <span className="font-semibold">1280</span>
            </div>
            <div className="relative">
              <Bell className="w-5 h-5 text-gray-400" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center">3</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#00D4FF] to-[#A855F7]" />
              <span className="text-sm">Arham Khan / Grade 12</span>
            </div>
          </div>
        </div>

        {/* Main 3-Column Layout */}
        <div className="grid grid-cols-[250px_1fr_260px] h-full pt-20 pb-16">
          {/* Left Column */}
          <div className="flex flex-col gap-4 p-4 overflow-y-auto">
            {/* Navbar */}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(0,212,255,0.2)]">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-[#00D4FF] to-[#A855F7]">
                <Mic className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-lg">AI Voice Tutor</h2>
                <p className="text-xs text-gray-400">Next-Gen Learning, Powered by AI</p>
              </div>
            </div>

            {/* Today's Plan */}
            <div className="p-4 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(0,212,255,0.2)]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Today's Plan</h3>
                <span className="text-xs text-gray-400">24 May, 2050</span>
              </div>
              <p className="text-sm text-gray-400 mb-4">You have 3 classes scheduled</p>
              <div className="space-y-3">
                {classes.map((cls, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-[#05071A]/40 border border-[rgba(0,212,255,0.1)]">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{cls.icon}</span>
                      <div>
                        <p className="font-semibold text-sm">{cls.subject}</p>
                        <p className="text-xs text-gray-400">{cls.time} — {cls.duration}</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-[#00D4FF]/20 text-[#00D4FF] border border-[#00D4FF]/40">
                      Upcoming
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Learning Assistant */}
            <div className="p-4 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(0,212,255,0.2)]">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
                <span className="text-sm font-semibold text-green-400">Online</span>
              </div>
              <div className="flex justify-center mb-4">
                <div className="relative">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 rounded-full border-2 border-dashed border-[#A855F7]/50"
                  />
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-[#00D4FF] to-[#A855F7] flex items-center justify-center">
                    <Brain className="w-8 h-8 text-white" />
                  </div>
                </div>
              </div>
              <p className="text-center text-sm mb-4">Hey Arham! 🔥 Ready to learn something amazing today?</p>
              <button className="w-full py-3 rounded-lg bg-gradient-to-r from-[#00D4FF] to-[#A855F7] font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                <Mic className="w-4 h-4" />
                Let's Talk
              </button>
            </div>
          </div>

          {/* Center Column */}
          <div className="flex flex-col gap-4 p-4 overflow-y-auto">
            {/* Voice Mode Status Pills */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(0,212,255,0.2)]">
                <div className="flex items-end gap-1 h-6">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ height: [8, 24, 8] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1 }}
                      className="w-1 bg-[#00D4FF] rounded-full"
                    />
                  ))}
                </div>
                <span className="font-semibold text-[#00D4FF]">Voice Mode — Active</span>
              </div>
              <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(168,85,247,0.2)]">
                <span className="text-2xl">😊</span>
                <span className="font-semibold text-[#A855F7]">AI Emotion — Engaged</span>
              </div>
            </div>

            {/* Avatar Section */}
            <div className="relative flex flex-col items-center justify-center py-8">
              <motion.h1
                className="text-6xl font-black mb-2 bg-gradient-to-r from-[#00D4FF] via-[#A855F7] to-[#00FFB3] bg-clip-text text-transparent"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                AVATAR
              </motion.h1>
              <p className="text-xl font-semibold text-white mb-2">AI Tutor</p>
              <p className="text-sm text-gray-400 mb-8">Your Personal AI Learning Partner</p>

              {/* Animated Rings */}
              <div className="relative mb-8">
                {[1, 2, 3, 4].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ rotate: 360, scale: [1, 1.1, 1] }}
                    transition={{ duration: 8 + i * 2, repeat: Infinity, ease: "linear" }}
                    className={`absolute rounded-full border border-[rgba(0,212,255,${0.3 - i * 0.05})]`}
                    style={{
                      width: `${200 + i * 40}px`,
                      height: `${200 + i * 40}px`,
                      left: `${-(20 + i * 20)}px`,
                      top: `${-(20 + i * 20)}px`,
                    }}
                  />
                ))}
                
                {/* Mic Button */}
                <div className="relative">
                  {[1, 2, 3].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                      className="absolute inset-0 rounded-full bg-[#00D4FF]/30 blur-xl"
                    />
                  ))}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => void toggleListening()}
                    disabled={isProcessing || isAiSpeaking}
                    className="relative w-24 h-24 rounded-full bg-gradient-to-r from-[#00D4FF] to-[#A855F7] flex items-center justify-center shadow-lg shadow-[#00D4FF]/40 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Mic className="w-10 h-10 text-white" />
                  </motion.button>
                </div>
              </div>

              <p className="text-sm text-gray-400">
                {isListening ? 'Listening...' : isProcessing ? 'Processing...' : isAiSpeaking ? 'AI Speaking...' : 'Tap or Hold to Speak'}
              </p>
              
              {errorMessage && (
                <p className="text-sm text-red-400 mt-2">{errorMessage}</p>
              )}

              {/* "I'm Stuck" Button - Only visible when AI is speaking */}
              <AnimatePresence>
                {isAiSpeaking && (
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => void handleImStuck()}
                    className="mt-4 px-6 py-3 rounded-full bg-gradient-to-r from-orange-500 to-red-500 font-semibold flex items-center gap-2 shadow-lg shadow-orange-500/40 hover:shadow-orange-500/60 transition-all"
                  >
                    <HelpCircle className="w-5 h-5" />
                    I'm Stuck
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Active Feature Chips */}
              <ActiveFeatureChips />
            </div>

            {/* Floating Panels */}
            <div className="flex justify-between gap-4">
              <div className="flex-1 p-4 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(0,212,255,0.2)]">
                <p className="text-sm font-semibold text-[#00D4FF] mb-3">Listening...</p>
                <div className="flex items-end gap-1 h-8">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ height: [8, 32, 8] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.08 }}
                      className="flex-1 bg-[#00D4FF] rounded-full"
                    />
                  ))}
                </div>
              </div>
              <div className="flex-1 p-4 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(168,85,247,0.2)]">
                <p className="text-sm font-semibold text-[#A855F7] mb-3">Understanding Your Question</p>
                <motion.div
                  animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="flex justify-center"
                >
                  <Brain className="w-12 h-12 text-[#A855F7]" />
                </motion.div>
              </div>
            </div>

            {/* Mode Toggle */}
            <div className="flex gap-2 p-1 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(0,212,255,0.2)]">
              {['Voice Chat', 'Text Chat', 'Hybrid Mode'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setSelectedMode(mode)}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition-all ${
                    selectedMode === mode
                      ? 'bg-gradient-to-r from-[#00D4FF] to-[#A855F7] text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Bottom Cards */}
            <div className="grid grid-cols-3 gap-4">
              {/* Live Conversation */}
              <div className="p-4 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(0,212,255,0.2)]">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-xs font-semibold text-green-400">Live</span>
                  <span className="text-sm font-bold">Conversation</span>
                </div>
                <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
                  {chatMessages.map((msg, idx) => (
                    <div key={idx} className={`text-xs ${msg.sender === 'AI Tutor' ? 'text-[#00D4FF]' : 'text-white'}`}>
                      <span className="font-semibold">{msg.sender}:</span> {msg.message}
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask anything..."
                    className="flex-1 px-3 py-2 rounded-lg bg-[#05071A]/40 border border-[rgba(0,212,255,0.1)] text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#00D4FF]/50"
                  />
                  <button className="p-2 rounded-lg bg-[#00D4FF]/20 text-[#00D4FF] hover:bg-[#00D4FF]/30">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Smart Suggestions */}
              <div className="p-4 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(168,85,247,0.2)]">
                <h3 className="text-sm font-bold mb-3">Smart Suggestions</h3>
                <div className="space-y-2">
                  {suggestions.map((suggestion, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-[#05071A]/40 hover:bg-[#05071A]/60 cursor-pointer transition-colors">
                      <span className="text-lg">{suggestion.icon}</span>
                      <span className="text-xs text-gray-300">{suggestion.text}</span>
                    </div>
                  ))}
                </div>
                <button className="w-full mt-3 text-xs text-[#A855F7] hover:underline flex items-center justify-center gap-1">
                  More Suggestions <MoreHorizontal className="w-3 h-3" />
                </button>
              </div>

              {/* Voice Visualizer */}
              <div className="p-4 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(0,255,179,0.2)]">
                <div className="flex items-center gap-2 mb-3">
                  <div className={`w-2 h-2 rounded-full ${isAiSpeaking ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`} />
                  <span className={`text-xs font-semibold ${isAiSpeaking ? 'text-green-400' : 'text-gray-500'}`}>
                    {isAiSpeaking ? 'Live' : 'Idle'}
                  </span>
                  <span className="text-sm font-bold">Voice Visualizer</span>
                </div>
                {isAiSpeaking ? (
                  <AudioWaveform />
                ) : (
                  <div className="flex items-end justify-center gap-1 h-20">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ height: [8, 40 + Math.random() * 40, 8] }}
                        transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.05 }}
                        className="w-2 bg-gradient-to-t from-[#A855F7] to-[#00FFB3] rounded-full"
                      />
                    ))}
                  </div>
                )}
                <p className="text-center text-xs text-gray-400 mt-2">
                  {isAiSpeaking ? 'AI is speaking...' : 'Waiting for input...'}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-4 p-4 overflow-y-auto">
            {/* Live Progress */}
            <div className="p-4 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(0,212,255,0.2)]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Live Progress</h3>
                <select className="text-xs bg-[#05071A]/40 border border-[rgba(0,212,255,0.1)] rounded-lg px-2 py-1 text-gray-400 focus:outline-none">
                  <option>This Week</option>
                  <option>This Month</option>
                  <option>This Year</option>
                </select>
              </div>
              <div className="flex justify-center mb-4">
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="#0a0d2a"
                      strokeWidth="12"
                      fill="none"
                    />
                    <motion.circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="url(#gradient)"
                      strokeWidth="12"
                      fill="none"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 0.82 }}
                      transition={{ duration: 1.5 }}
                      style={{
                        filter: 'drop-shadow(0 0 8px #00D4FF)',
                      }}
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#00D4FF" />
                        <stop offset="100%" stopColor="#00FFB3" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-[#00D4FF]">82%</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#00D4FF]/20 flex items-center justify-center">
                      <BookOpen className="w-4 h-4 text-[#00D4FF]" />
                    </div>
                    <span className="text-sm">Lessons Completed</span>
                  </div>
                  <span className="font-bold text-[#00D4FF]">18</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#A855F7]/20 flex items-center justify-center">
                      <BarChart3 className="w-4 h-4 text-[#A855F7]" />
                    </div>
                    <span className="text-sm">Quizzes Taken</span>
                  </div>
                  <span className="font-bold text-[#A855F7]">12</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#00FFB3]/20 flex items-center justify-center">
                      <Timer className="w-4 h-4 text-[#00FFB3]" />
                    </div>
                    <span className="text-sm">Study Time</span>
                  </div>
                  <span className="font-bold text-[#00FFB3]">12.4h</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center">
                      <Target className="w-4 h-4 text-orange-400" />
                    </div>
                    <span className="text-sm">Avg. Score</span>
                  </div>
                  <span className="font-bold text-orange-400">91%</span>
                </div>
              </div>
            </div>

            {/* Performance Graph */}
            <div className="p-4 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(168,85,247,0.2)]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Performance Graph</h3>
                <select className="text-xs bg-[#05071A]/40 border border-[rgba(168,85,247,0.1)] rounded-lg px-2 py-1 text-gray-400 focus:outline-none">
                  <option>This Week</option>
                  <option>This Month</option>
                </select>
              </div>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.1)" />
                  <XAxis 
                    dataKey="day" 
                    tick={{ fill: '#9ca3af', fontSize: 10 }}
                    axisLine={{ stroke: 'rgba(168,85,247,0.2)' }}
                  />
                  <YAxis 
                    tick={{ fill: '#9ca3af', fontSize: 10 }}
                    axisLine={{ stroke: 'rgba(168,85,247,0.2)' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0a0d2a', 
                      border: '1px solid rgba(168,85,247,0.3)',
                      borderRadius: '8px'
                    }}
                    itemStyle={{ color: '#A855F7' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="url(#lineGradient)" 
                    strokeWidth={3}
                    dot={{ fill: '#A855F7', r: 4 }}
                    activeDot={{ r: 6, fill: '#00D4FF' }}
                    style={{
                      filter: 'drop-shadow(0 0 8px #A855F7)',
                    }}
                  />
                  <defs>
                    <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#00D4FF" />
                      <stop offset="100%" stopColor="#A855F7" />
                    </linearGradient>
                  </defs>
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* AI Feedback */}
            <div className="p-4 rounded-xl bg-[#0a0d2a]/60 border border-[rgba(0,255,179,0.2)]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-lg">AI Feedback</h3>
                <button className="text-xs text-[#00FFB3] hover:underline">See All</button>
              </div>
              <p className="text-sm text-gray-300 mb-3">
                Wow! Your understanding of Physics has improved by 18% 🚀 You're in the top 5% of Grade 12 students! 🎯
              </p>
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-[#00D4FF] to-[#A855F7] flex items-center justify-center">
                  <span className="text-3xl">🤖</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bar */}
        <div className="absolute bottom-0 left-0 right-0 z-10 flex items-center justify-between px-6 py-3 bg-[#05071A]/80 backdrop-blur-md border-t border-[rgba(0,212,255,0.2)]">
          <button className="p-2 rounded-lg bg-[#0a0d2a]/60 border border-[rgba(0,212,255,0.2)] hover:border-[#00D4FF]/50 transition-colors">
            <ChevronLeft className="w-5 h-5 text-gray-400" />
          </button>
          <div className="flex-1 mx-4 overflow-hidden">
            <motion.p
              animate={{ x: [0, -500, 0] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="whitespace-nowrap text-sm text-gray-400"
            >
              The future belongs to those who learn more and adapt faster. — AI Tutor 5.0
            </motion.p>
          </div>
          <button className="p-2 rounded-lg bg-[#0a0d2a]/60 border border-[rgba(0,212,255,0.2)] hover:border-[#00D4FF]/50 transition-colors">
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
