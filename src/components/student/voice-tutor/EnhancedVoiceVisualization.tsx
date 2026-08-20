import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, X } from 'lucide-react'

interface EnhancedVoiceVisualizationProps {
  onClose: () => void
  avatarGender: 'male' | 'female'
  language: string
  studentId: string
}

export function EnhancedVoiceVisualization({
  onClose,
  avatarGender,
  language,
  studentId,
}: EnhancedVoiceVisualizationProps) {
  const [isListening, setIsListening] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)
  const recognitionRef = useRef<any>(null)
  const animationRef = useRef<number>()

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = true
      recognitionRef.current.interimResults = true
      recognitionRef.current.lang = language

      recognitionRef.current.onstart = () => {
        setIsListening(true)
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current.onresult = (event: any) => {
        // Handle speech recognition results
        const results = event.results
        for (let i = event.resultIndex; i < results.length; i++) {
          if (results[i].isFinal) {
            // Process final result
            console.log('Speech recognized:', results[i][0].transcript)
          }
        }
      }

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
      }
    }

    // Simulate audio level animation when listening
    const animateAudioLevel = () => {
      if (isListening) {
        setAudioLevel(Math.random() * 100)
      } else {
        setAudioLevel(0)
      }
      animationRef.current = requestAnimationFrame(animateAudioLevel)
    }

    animateAudioLevel()

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isListening, language])

  const toggleListening = () => {
    if (recognitionRef.current) {
      if (isListening) {
        recognitionRef.current.stop()
      } else {
        recognitionRef.current.start()
      }
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
      >
        {/* Animated Gradient Background */}
        <motion.div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 20% 30%, rgba(59, 130, 246, 0.4) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(168, 85, 247, 0.4) 0%, transparent 50%),
              radial-gradient(circle at 40% 80%, rgba(236, 72, 153, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 70% 70%, rgba(6, 182, 212, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 50% 50%, rgba(34, 197, 94, 0.2) 0%, transparent 50%)
            `,
          }}
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          {/* Animated color blobs */}
          <motion.div
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl"
            animate={{
              x: [0, 100, 0],
              y: [0, -50, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <motion.div
            className="absolute top-1/3 right-1/4 w-80 h-80 bg-purple-500/30 rounded-full blur-3xl"
            animate={{
              x: [0, -80, 0],
              y: [0, 60, 0],
              scale: [1, 1.3, 1],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 1,
            }}
          />
          <motion.div
            className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-pink-500/30 rounded-full blur-3xl"
            animate={{
              x: [0, 50, 0],
              y: [0, -70, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 2,
            }}
          />
          <motion.div
            className="absolute bottom-1/3 right-1/3 w-64 h-64 bg-cyan-500/30 rounded-full blur-3xl"
            animate={{
              x: [0, -60, 0],
              y: [0, 40, 0],
              scale: [1, 1.25, 1],
            }}
            transition={{
              duration: 9,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 0.5,
            }}
          />
          <motion.div
            className="absolute top-1/2 left-1/2 w-56 h-56 bg-green-500/30 rounded-full blur-3xl"
            animate={{
              x: [0, 30, 0],
              y: [0, -30, 0],
              scale: [1, 1.15, 1],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 1.5,
            }}
          />
        </motion.div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-10 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center hover:bg-white/20 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-white" />
        </button>

        {/* Main Content */}
        <div className="relative z-10 flex flex-col items-center justify-center">
          {/* Voice Visualizer */}
          <div className="relative w-64 h-64 flex items-center justify-center mb-8">
            {/* Circular Pulses */}
            {[1, 2, 3, 4, 5].map((i) => (
              <motion.div
                key={i}
                className="absolute rounded-full border-2 border-white/30"
                style={{
                  width: `${80 + i * 35}px`,
                  height: `${80 + i * 35}px`,
                }}
                animate={{
                  scale: isListening ? [1, 1.5, 1] : [1, 1.1, 1],
                  opacity: isListening ? [0.5, 0.2, 0.5] : [0.3, 0.5, 0.3],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: 'easeInOut',
                }}
              />
            ))}

            {/* Sound Waves */}
            <div className="absolute inset-0 flex items-center justify-center">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 bg-gradient-to-t from-blue-500 via-purple-500 to-pink-500 rounded-full"
                  style={{
                    height: isListening ? `${20 + audioLevel * 0.6}px` : '20px',
                    transform: `rotate(${i * 30}deg) translateY(-100px)`,
                  }}
                  animate={{
                    height: isListening
                      ? [20, 40 + Math.random() * 60, 20]
                      : [20, 25, 20],
                  }}
                  transition={{
                    duration: 0.5,
                    repeat: Infinity,
                    delay: i * 0.05,
                  }}
                />
              ))}
            </div>

            {/* Center Circle */}
            <motion.div
              className="relative w-24 h-24 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-2xl"
              animate={{
                scale: isListening ? [1, 1.1, 1] : [1, 1.05, 1],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <motion.div
                className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 blur-xl opacity-50"
                animate={{
                  scale: isListening ? [1, 1.3, 1] : [1, 1.1, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
              <div className="relative z-10 w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                {isListening ? (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                  >
                    <Mic className="w-8 h-8 text-white" />
                  </motion.div>
                ) : (
                  <Mic className="w-8 h-8 text-white" />
                )}
              </div>
            </motion.div>
          </div>

          {/* Status Text */}
          <motion.p
            className="text-white text-xl font-semibold mb-8 text-center"
            animate={{
              opacity: [0.7, 1, 0.7],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
          >
            {isListening ? 'Listening...' : 'Tap to speak'}
          </motion.p>

          {/* Microphone Button */}
          <motion.button
            onClick={toggleListening}
            className="relative w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-2xl shadow-purple-500/50"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            animate={{
              boxShadow: isListening
                ? '0 0 30px rgba(168, 85, 247, 0.6), 0 0 60px rgba(168, 85, 247, 0.4)'
                : '0 0 20px rgba(168, 85, 247, 0.4), 0 0 40px rgba(168, 85, 247, 0.2)',
            }}
            transition={{
              duration: 0.3,
            }}
          >
            {/* Glow Effect */}
            <motion.div
              className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 blur-xl opacity-50"
              animate={{
                scale: isListening ? [1, 1.5, 1] : [1, 1.2, 1],
                opacity: isListening ? [0.5, 0.8, 0.5] : [0.3, 0.5, 0.3],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            
            {/* Pulse Rings */}
            {isListening && [1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="absolute rounded-full border-2 border-white/50"
                style={{
                  width: '100%',
                  height: '100%',
                }}
                animate={{
                  scale: [1, 2, 2],
                  opacity: [0.6, 0, 0],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.3,
                  ease: 'easeOut',
                }}
              />
            ))}

            {/* Mic Icon */}
            <motion.div
              className="relative z-10"
              animate={{
                rotate: isListening ? [0, 5, -5, 0] : 0,
              }}
              transition={{
                duration: 0.5,
                repeat: isListening ? Infinity : 0,
              }}
            >
              <Mic className="w-8 h-8 text-white" />
            </motion.div>
          </motion.button>

          {/* Additional Info */}
          <div className="mt-8 text-center">
            <p className="text-white/60 text-sm">
              Language: {language} | Avatar: {avatarGender}
            </p>
            <p className="text-white/40 text-xs mt-2">
              Student ID: {studentId.slice(0, 8)}...
            </p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
