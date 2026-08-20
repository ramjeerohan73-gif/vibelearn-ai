import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, PhoneOff, Settings, X } from '../../ui/icons'
import { getSpeechToTextService, type SpeechRecognitionState } from '../../../services/speechToTextService'
import { getTextToSpeechService, type TextToSpeechConfig } from '../../../services/textToSpeechService'
import { getAIPipelineService, type AIRequest } from '../../../services/aiPipelineService'
import { getConversationMemoryService } from '../../../services/conversationMemoryService'
import { getSettingsIntegrationService, type TutorMode } from '../../../services/settingsIntegrationService'
import { AudioWaveform } from './AudioWaveform'

interface AvatarVoiceInterfaceProps {
  isOpen: boolean
  onClose: () => void
  avatarGender: 'male' | 'female' | null
  language: string
  mode: TutorMode
  studentId: string
  showAvatar: boolean
  avatarName?: string
}

export function AvatarVoiceInterface({
  isOpen,
  onClose,
  avatarGender,
  language,
  mode,
  studentId,
  showAvatar,
  avatarName = 'AI Tutor',
}: AvatarVoiceInterfaceProps) {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [aiResponse, setAiResponse] = useState('')
  const [_speechState, setSpeechState] = useState<SpeechRecognitionState>('idle')
  const [sessionId, setSessionId] = useState<string>('')
  const [showCustomize, setShowCustomize] = useState(false)

  const sttService = useRef(getSpeechToTextService())
  const ttsService = useRef(getTextToSpeechService())
  const aiPipelineService = useRef(getAIPipelineService())
  const conversationService = useRef(getConversationMemoryService())
  const settingsService = useRef(getSettingsIntegrationService())

  useEffect(() => {
    if (isOpen && !sessionId) {
      // Initialize voice tutor session with backend
      initializeSession()
    }
  }, [isOpen, sessionId])

  const initializeSession = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_API_URL}/api/voice-tutor/session/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          mode: mode === 'teacher' ? 'general' : mode,
          settings: {
            personality: mode,
            language: language,
            voiceSpeed: 'normal',
            voiceStyle: 'friendly',
          }
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data?.session?.id) {
          setSessionId(data.data.session.id)
          console.log('Voice tutor session initialized:', data.data.session.id)
        }
      } else {
        throw new Error(`Backend returned ${response.status}`)
      }
    } catch (error) {
      console.error('Failed to initialize voice tutor session:', error)
      // Fallback: create local session
      const localSessionId = `local_${Date.now()}`
      setSessionId(localSessionId)
      conversationService.current.createSession(studentId, language, mode, avatarGender)
    }
  }

  useEffect(() => {
    const stt = sttService.current
    
    const unsubscribeResult = stt.onResult((result) => {
      setTranscript(result.transcript)
    })

    const unsubscribeState = stt.onStateChange((state) => {
      setSpeechState(state)
      setIsListening(state === 'listening')
    })

    return () => {
      unsubscribeResult()
      unsubscribeState()
    }
  }, [])

  useEffect(() => {
    const tts = ttsService.current
    
    const unsubscribe = tts.onSpeakingStateChange(() => {
      setIsSpeaking(tts.isCurrentlySpeaking())
    })

    return () => {
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!isOpen) {
      sttService.current.stop()
      ttsService.current.cancel()
    }
  }, [isOpen])

  const initializeSpeechRecognition = () => {
    const stt = sttService.current
    const success = stt.initialize({
      language,
      continuous: false,
      interimResults: true,
      maxAlternatives: 1,
    })
    
    if (!success) {
      console.error('Failed to initialize speech recognition')
    }
  }

  const toggleListening = async () => {
    const stt = sttService.current
    
    if (isListening) {
      stt.stop()
      
      // Process the transcript when user stops speaking
      if (transcript.trim()) {
        await processUserQuestion(transcript.trim())
      }
      
      setTranscript('')
    } else {
      initializeSpeechRecognition()
      stt.start()
    }
  }

  const processUserQuestion = async (question: string) => {
    if (!sessionId) return

    try {
      // Try backend voice tutor API first
      const response = await fetch(`${import.meta.env.VITE_BACKEND_API_URL}/api/voice-tutor/session/${sessionId}/turn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: question,
          studentId,
          sessionId,
        })
      })

      let aiResponseText = ''

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data?.response) {
          aiResponseText = data.data.response
          setAiResponse(aiResponseText)
        }
      } else {
        // Fallback to local AI pipeline service
        console.log('Backend API failed, using local fallback')
        const request: AIRequest = {
          question,
          language,
          mode,
          studentId,
          sessionId,
        }
        const localResponse = await aiPipelineService.current.processRequest(request)
        aiResponseText = localResponse.content
        setAiResponse(aiResponseText)
      }

      // Speak the response
      const voiceProfile = settingsService.current.getVoiceProfile(mode, avatarGender)
      const ttsConfig: TextToSpeechConfig = {
        voice: null,
        rate: voiceProfile.rate as any,
        pitch: voiceProfile.pitch as any,
        volume: 1,
        language,
        gender: avatarGender || 'male',
      }

      ttsService.current.speak(aiResponseText, ttsConfig)
    } catch (error) {
      console.error('Failed to process question:', error)
      // Final fallback to local AI pipeline
      try {
        const request: AIRequest = {
          question,
          language,
          mode,
          studentId,
          sessionId,
        }
        const localResponse = await aiPipelineService.current.processRequest(request)
        setAiResponse(localResponse.content)
        const voiceProfile = settingsService.current.getVoiceProfile(mode, avatarGender)
        const ttsConfig: TextToSpeechConfig = {
          voice: null,
          rate: voiceProfile.rate as any,
          pitch: voiceProfile.pitch as any,
          volume: 1,
          language,
          gender: avatarGender || 'male',
        }
        ttsService.current.speak(localResponse.content, ttsConfig)
      } catch (localError) {
        console.error('Local fallback also failed:', localError)
      }
    }
  }

  const handleEndCall = () => {
    sttService.current.stop()
    ttsService.current.cancel()
    onClose()
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex flex-col bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 text-white"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500/20">
              <span className="text-lg">🎓</span>
            </div>
            <div>
              <h2 className="text-lg font-bold">{avatarName}</h2>
              <p className="text-xs text-slate-400 capitalize">{mode} Mode · {language}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {showAvatar && (
              <button
                type="button"
                onClick={() => setShowCustomize(true)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <Settings className="h-5 w-5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleEndCall}
              className="rounded-lg p-2 text-slate-400 hover:bg-red-500/20 hover:text-red-400"
            >
              <PhoneOff className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 flex-col items-center justify-center px-4 sm:px-6">
          {/* Avatar Display */}
          {showAvatar && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-8 relative"
            >
              <div className="relative h-64 w-64 sm:h-80 sm:w-80">
                {/* Avatar Placeholder - In production, this would be a realistic 3D avatar */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    animate={{
                      scale: isSpeaking ? [1, 1.05, 1] : 1,
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: isSpeaking ? Infinity : 0,
                    }}
                    className="relative"
                  >
                    <div className="flex h-48 w-48 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-indigo-600 shadow-2xl">
                      <span className="text-8xl">
                        {avatarGender === 'female' ? '👩‍🏫' : '👨‍🏫'}
                      </span>
                    </div>
                    
                    {/* Speaking Animation */}
                    {isSpeaking && (
                      <motion.div
                        className="absolute -inset-4 rounded-full bg-violet-500/30 blur-xl"
                        animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.5, 0.2, 0.5],
                        }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                        }}
                      />
                    )}
                  </motion.div>
                </div>

                {/* Status Indicator */}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
                  <div className="flex items-center gap-2 rounded-full bg-slate-900/80 px-4 py-2 text-xs font-medium backdrop-blur-sm">
                    <div className={`h-2 w-2 rounded-full ${isSpeaking ? 'bg-green-400' : isListening ? 'bg-blue-400' : 'bg-slate-400'}`} />
                    <span>
                      {isSpeaking ? 'Speaking' : isListening ? 'Listening...' : 'Ready'}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Transcript Display */}
          <AnimatePresence mode="wait">
            {(transcript || aiResponse) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mb-8 max-w-2xl text-center"
              >
                {transcript && (
                  <p className="mb-2 text-sm text-slate-400">You said:</p>
                )}
                <p className="text-lg font-medium text-white">
                  {transcript || aiResponse}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Voice Wave Animation */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="w-full max-w-lg"
          >
            <AudioWaveform />
          </motion.div>

          {/* Microphone Button */}
          <motion.button
            type="button"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleListening}
            className={`mt-8 flex h-20 w-20 items-center justify-center rounded-full text-white shadow-2xl transition-all ${
              isListening
                ? 'bg-red-500 shadow-red-500/40'
                : 'bg-gradient-to-r from-violet-500 to-indigo-500 shadow-violet-500/40'
            }`}
          >
            {isListening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
          </motion.button>

          <p className="mt-4 text-sm text-slate-400">
            {isListening ? 'Tap to stop' : 'Tap to speak'}
          </p>
        </div>

        {/* Customize Modal */}
        <AnimatePresence>
          {showCustomize && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                className="glass-panel w-full max-w-md p-6"
              >
                <div className="mb-6 flex items-start justify-between">
                  <h3 className="text-xl font-bold text-slate-900">Customize Avatar</h3>
                  <button
                    type="button"
                    onClick={() => setShowCustomize(false)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Avatar Name
                    </label>
                    <input
                      type="text"
                      defaultValue={avatarName}
                      className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                      placeholder="Enter avatar name"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Theme
                    </label>
                    <select className="w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20">
                      <option value="default">Default</option>
                      <option value="warm">Warm</option>
                      <option value="cool">Cool</option>
                      <option value="nature">Nature</option>
                      <option value="cosmic">Cosmic</option>
                      <option value="minimal">Minimal</option>
                      <option value="elegant">Elegant</option>
                      <option value="playful">Playful</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCustomize(false)}
                  className="mt-6 w-full rounded-lg bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/30 transition-all hover:shadow-violet-500/40"
                >
                  Save Changes
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  )
}
