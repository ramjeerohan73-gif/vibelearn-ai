import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Mic, Square, Radio, Clock } from "lucide-react"
import { AmbientBackground } from "../components/AmbientBackground"
import { Audience } from "../components/arena/Audience"
import { Stage } from "../components/arena/Stage"
import { Lighting } from "../components/arena/Lighting"
import { GlowButton } from "../components/GlowButton"
import { getTextToSpeechService } from "../../../services/textToSpeechService"
import { getSpeechToTextService } from "../../../services/speechToTextService"
import { getSpeechAnalysisService, type SpeechAnalysisData } from "../utils/speechAnalysis"
import { getCameraManager } from "../utils/camera"
import { getPoseDetector } from "../utils/poseDetection"
import { getLiveCoachingEngine, type LiveCoachingMessage, type SessionReplayEvent, cleanupLiveCoachingEngine } from "../utils/liveCoaching"

type ArenaState = 'idle' | 'intro' | 'countdown' | 'speaking' | 'ending'

export function ArenaPage() {
  const navigate = (path: string) => {
    window.history.pushState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
  
  const [arenaState, setArenaState] = useState<ArenaState>('idle')
  const [countdown, setCountdown] = useState<number | null>(null)
  const [studentName, setStudentName] = useState('Student')
  const [speechAnalysis, setSpeechAnalysis] = useState<SpeechAnalysisData | null>(null)
  const [liveCoachingMessages, setLiveCoachingMessages] = useState<LiveCoachingMessage[]>([])
  
  const applauseRef = useRef<HTMLAudioElement | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const animationFrameRef = useRef<number | null>(null)
  
  const ttsService = getTextToSpeechService()
  const sttService = getSpeechToTextService()
  const analysisService = getSpeechAnalysisService()
  const cameraManager = getCameraManager()
  const poseDetector = getPoseDetector()
  const liveCoachingEngine = getLiveCoachingEngine()

  // Get student name from auth or localStorage
  useEffect(() => {
    const storedName = localStorage.getItem('studentName') || 'Student'
    setStudentName(storedName)
  }, [])

  // Create applause audio element
  useEffect(() => {
    applauseRef.current = new Audio('/sounds/applause.mp3')
    applauseRef.current.loop = true
    applauseRef.current.volume = 0.3
    
    return () => {
      if (applauseRef.current) {
        applauseRef.current.pause()
        applauseRef.current = null
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      cleanupLiveCoachingEngine()
    }
  }, [])

  // Subscribe to live coaching messages
  useEffect(() => {
    const unsubscribe = liveCoachingEngine.subscribe((message) => {
      setLiveCoachingMessages(prev => {
        // Remove expired messages
        const now = Date.now()
        const filtered = prev.filter(m => now - m.timestamp < m.duration)
        // Add new message if not already present
        if (!filtered.find(m => m.message === message.message)) {
          return [...filtered, message]
        }
        return filtered
      })
    })

    return () => {
      unsubscribe()
    }
  }, [liveCoachingEngine])

  // Subscribe to live coaching events for session replay
  useEffect(() => {
    if (arenaState !== 'speaking') return

    const unsubscribe = liveCoachingEngine.subscribeToEvents((event) => {
      // Convert absolute timestamp to relative timestamp from speech start
      const speechStartTime = Date.now() - (analysisService.getRealtimeMetrics().currentWpm > 0 ? 1 : 0) * 1000 // Approximate
      const relativeTimestamp = event.timestamp - speechStartTime
      
      analysisService.addSessionReplayEvent({
        ...event,
        timestamp: relativeTimestamp
      })
    })

    return () => {
      unsubscribe()
    }
  }, [arenaState, analysisService, liveCoachingEngine])

  // Update live coaching metrics periodically and generate session replay events
  useEffect(() => {
    if (arenaState !== 'speaking') return

    let lastEyeContact = 100
    let lastWpm = 0
    let lastPosture = 100
    let lastConfidence = 100
    const eventCooldowns = new Map<string, number>() // Track last event time per type

    const updateInterval = setInterval(() => {
      const realtimeMetrics = analysisService.getRealtimeMetrics()
      const bodyLanguageMetrics = poseDetector.getCurrentBodyLanguageMetrics()

      liveCoachingEngine.updateMetrics({
        wpm: realtimeMetrics.currentWpm,
        eyeContactPercentage: bodyLanguageMetrics?.eyeContact.audienceFocusPercentage || 0,
        handsVisiblePercentage: bodyLanguageMetrics?.handMovement.handsVisiblePercentage || 0,
        postureScore: bodyLanguageMetrics?.posture.postureStability || 0,
        confidenceScore: bodyLanguageMetrics?.confidence || 0,
        fillerWordCount: realtimeMetrics.fillerWordDetected ? 1 : 0, // Simplified for live coaching
        speechDuration: realtimeMetrics.currentWpm > 0 ? 1 : 0 // Simplified duration for live coaching
      })

      // Generate session replay events based on metric changes
      const now = Date.now()
      const cooldownMs = 3000 // 3 second cooldown between same event types

      if (bodyLanguageMetrics) {
        // Eye contact events
        const eyeContact = bodyLanguageMetrics.eyeContact.audienceFocusPercentage
        if (eyeContact < 50 && lastEyeContact >= 50) {
          if (!eventCooldowns.has('eye_contact_low') || now - eventCooldowns.get('eye_contact_low')! > cooldownMs) {
            analysisService.addSessionReplayEvent({
              eventType: 'eye_contact',
              value: `${eyeContact.toFixed(0)}%`,
              severity: 'negative',
              category: 'body_language'
            })
            eventCooldowns.set('eye_contact_low', now)
          }
        } else if (eyeContact > 85 && lastEyeContact <= 85) {
          if (!eventCooldowns.has('eye_contact_high') || now - eventCooldowns.get('eye_contact_high')! > cooldownMs) {
            analysisService.addSessionReplayEvent({
              eventType: 'eye_contact',
              value: `${eyeContact.toFixed(0)}%`,
              severity: 'positive',
              category: 'body_language'
            })
            eventCooldowns.set('eye_contact_high', now)
          }
        }
        lastEyeContact = eyeContact

        // Speaking pace events
        const wpm = realtimeMetrics.currentWpm
        if (wpm > 150 && lastWpm <= 150) {
          if (!eventCooldowns.has('pace_fast') || now - eventCooldowns.get('pace_fast')! > cooldownMs) {
            analysisService.addSessionReplayEvent({
              eventType: 'speaking_pace',
              value: `${wpm} WPM`,
              severity: 'negative',
              category: 'speech'
            })
            eventCooldowns.set('pace_fast', now)
          }
        } else if (wpm < 80 && lastWpm >= 80 && wpm > 0) {
          if (!eventCooldowns.has('pace_slow') || now - eventCooldowns.get('pace_slow')! > cooldownMs) {
            analysisService.addSessionReplayEvent({
              eventType: 'speaking_pace',
              value: `${wpm} WPM`,
              severity: 'negative',
              category: 'speech'
            })
            eventCooldowns.set('pace_slow', now)
          }
        }
        lastWpm = wpm

        // Posture events
        const posture = bodyLanguageMetrics.posture.postureStability
        if (posture < 60 && lastPosture >= 60) {
          if (!eventCooldowns.has('posture_low') || now - eventCooldowns.get('posture_low')! > cooldownMs) {
            analysisService.addSessionReplayEvent({
              eventType: 'posture',
              value: `${posture.toFixed(0)}%`,
              severity: 'negative',
              category: 'body_language'
            })
            eventCooldowns.set('posture_low', now)
          }
        } else if (posture > 85 && lastPosture <= 85) {
          if (!eventCooldowns.has('posture_high') || now - eventCooldowns.get('posture_high')! > cooldownMs) {
            analysisService.addSessionReplayEvent({
              eventType: 'posture',
              value: `${posture.toFixed(0)}%`,
              severity: 'positive',
              category: 'body_language'
            })
            eventCooldowns.set('posture_high', now)
          }
        }
        lastPosture = posture

        // Confidence events
        const confidence = bodyLanguageMetrics.confidence
        if (confidence > 80 && lastConfidence <= 80) {
          if (!eventCooldowns.has('confidence_high') || now - eventCooldowns.get('confidence_high')! > cooldownMs) {
            analysisService.addSessionReplayEvent({
              eventType: 'confidence',
              value: `${confidence.toFixed(0)}%`,
              severity: 'positive',
              category: 'body_language'
            })
            eventCooldowns.set('confidence_high', now)
          }
        }
        lastConfidence = confidence

        // Gesture events
        if (bodyLanguageMetrics.handMovement.gestureCount > 0) {
          const gestureCount = bodyLanguageMetrics.handMovement.gestureCount
          if (gestureCount % 5 === 0 && gestureCount > 0) { // Every 5 gestures
            if (!eventCooldowns.has(`gesture_${gestureCount}`) || now - eventCooldowns.get(`gesture_${gestureCount}`)! > cooldownMs) {
              analysisService.addSessionReplayEvent({
                eventType: 'gesture',
                value: `Gesture #${gestureCount}`,
                severity: 'neutral',
                category: 'body_language'
              })
              eventCooldowns.set(`gesture_${gestureCount}`, now)
            }
          }
        }

        // Standing stability events
        if (bodyLanguageMetrics.standingStability.pacing) {
          if (!eventCooldowns.has('pacing') || now - eventCooldowns.get('pacing')! > cooldownMs) {
            analysisService.addSessionReplayEvent({
              eventType: 'posture',
              value: 'Pacing detected',
              severity: 'negative',
              category: 'body_language'
            })
            eventCooldowns.set('pacing', now)
          }
        }

        if (bodyLanguageMetrics.standingStability.unstablePosture) {
          if (!eventCooldowns.has('unstable') || now - eventCooldowns.get('unstable')! > cooldownMs) {
            analysisService.addSessionReplayEvent({
              eventType: 'posture',
              value: 'Posture unstable',
              severity: 'negative',
              category: 'body_language'
            })
            eventCooldowns.set('unstable', now)
          }
        }
      }
    }, 400) // Update every 400ms

    return () => {
      clearInterval(updateInterval)
      eventCooldowns.clear()
    }
  }, [arenaState, analysisService, poseDetector, liveCoachingEngine])

  // Start/stop live coaching engine based on arena state
  useEffect(() => {
    if (arenaState === 'speaking') {
      liveCoachingEngine.start()
    } else {
      liveCoachingEngine.stop()
      setLiveCoachingMessages([])
    }
  }, [arenaState, liveCoachingEngine])

  const playApplause = () => {
    if (applauseRef.current) {
      applauseRef.current.currentTime = 0
      applauseRef.current.play().catch((error) => {
        console.log('Applause audio not available, proceeding without sound')
      })
    }
  }

  const stopApplause = () => {
    if (applauseRef.current) {
      applauseRef.current.pause()
    }
  }

  const speakHostIntro = async () => {
    const introText = `Ladies and Gentlemen... Please welcome ${studentName} to today's AI Speech Arena. We wish you the very best for your presentation. The stage is yours.`
    
    return new Promise<void>((resolve) => {
      ttsService.speak(
        introText,
        {
          voice: null,
          rate: 1,
          pitch: 1,
          volume: 1,
          language: 'en-US',
          gender: 'male'
        },
        () => {
          console.log('Host intro started')
        },
        () => {
          console.log('Host intro finished')
          resolve()
        }
      )
    })
  }

  const speakHostOutro = async () => {
    const outroText = 'Excellent presentation. Please wait while I prepare your personalized AI feedback.'
    
    return new Promise<void>((resolve) => {
      ttsService.speak(
        outroText,
        {
          voice: null,
          rate: 1,
          pitch: 1,
          volume: 1,
          language: 'en-US',
          gender: 'male'
        },
        () => {
          console.log('Host outro started')
        },
        () => {
          console.log('Host outro finished')
          resolve()
        }
      )
    })
  }

  const runCountdown = async () => {
    for (let i = 3; i >= 1; i--) {
      setCountdown(i)
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
    setCountdown(0) // START
    await new Promise(resolve => setTimeout(resolve, 1000))
    setCountdown(null)
  }

  const startSpeech = async () => {
    setArenaState('intro')
    
    // Play applause
    playApplause()
    
    // Speak host intro
    await speakHostIntro()
    
    // Stop applause before countdown
    stopApplause()
    
    // Run countdown
    setArenaState('countdown')
    await runCountdown()
    
    // Start speaking phase
    setArenaState('speaking')
    
    // Initialize camera for pose detection
    try {
      const cameraState = await cameraManager.requestPermission()
      if (cameraState.status === 'denied') {
        console.error('Camera permission denied')
        return
      }
      
      if (videoRef.current) {
        cameraManager.attachToVideo(videoRef.current)
        await cameraManager.startVideo()
      }
    } catch (error) {
      console.error('Camera initialization failed:', error)
    }
    
    // Initialize pose detector
    await poseDetector.initialize()
    
    // Set up pose detection callback
    poseDetector.onResults((results) => {
      if (results.poseLandmarks) {
        const detection = poseDetector.detect(results.poseLandmarks)
        
        // Use real body language metrics from pose detector
        if (detection.bodyLanguage) {
          analysisService.addPoseMetrics({
            handMovement: detection.bodyLanguage.handMovement.movementFrequency * 100,
            bodyPosture: detection.bodyLanguage.posture.postureStability,
            eyeContact: detection.bodyLanguage.eyeContact.eyeContactPercentage,
            facialExpression: detection.bodyLanguage.confidence // Use confidence as proxy for facial expression
          })
        }
      }
    })
    
    // Start pose detection loop
    const detectLoop = async () => {
      if (arenaState !== 'speaking' || !videoRef.current) return
      
      if (videoRef.current.readyState >= 2) {
        await poseDetector.send(videoRef.current)
      }
      
      animationFrameRef.current = requestAnimationFrame(detectLoop)
    }
    
    if (videoRef.current) {
      detectLoop()
    }
    
    // Initialize speech recognition
    sttService.initialize({
      language: 'en-US',
      continuous: true,
      interimResults: true,
      maxAlternatives: 1
    })
    
    // Start speech analysis
    analysisService.startRecording()
    
    // Start speech recognition
    sttService.start()
    
    // Start pronunciation tracking
    sttService.startPronunciationTracking()
    
    // Listen for speech results
    sttService.onResult((result) => {
      analysisService.addTranscript(result.transcript)
    })
  }

  const endSpeech = async () => {
    setArenaState('ending')
    
    // Stop speech recognition
    sttService.stop()
    
    // Stop pronunciation tracking and get metrics
    sttService.stopPronunciationTracking()
    const pronunciationMetrics = sttService.getPronunciationMetrics()
    analysisService.setRawPronunciationMetrics(pronunciationMetrics)
    
    // Stop speech analysis
    analysisService.stopRecording()
    
    // Get timeline and confidence history from pose detector
    const timeline = poseDetector.getTimeline()
    const confidenceHistory = poseDetector.getConfidenceHistory()
    
    // Get current body language metrics
    const bodyLanguageMetrics = poseDetector.getCurrentBodyLanguageMetrics()
    
    if (bodyLanguageMetrics) {
      // Extract raw measurements
      const rawMetrics = {
        handMovementDistance: bodyLanguageMetrics.handMovement.totalMovementDistance,
        gestureCount: bodyLanguageMetrics.handMovement.gestureCount,
        gestureDuration: bodyLanguageMetrics.handMovement.gestureDuration,
        gestureSymmetry: bodyLanguageMetrics.handMovement.gestureSymmetry,
        handsVisiblePercentage: bodyLanguageMetrics.handMovement.handsVisiblePercentage,
        shoulderAlignment: bodyLanguageMetrics.posture.shoulderAlignment,
        hipAlignment: bodyLanguageMetrics.posture.hipAlignment,
        bodyTilt: bodyLanguageMetrics.posture.bodyTilt,
        postureTiltAverage: bodyLanguageMetrics.posture.bodyTilt,
        eyeAwayTime: bodyLanguageMetrics.eyeContact.lookingAway ? bodyLanguageMetrics.eyeContact.totalFrames : 0,
        faceVisibleTime: bodyLanguageMetrics.facialStability.faceVisibleFrames,
        faceVisiblePercentage: bodyLanguageMetrics.facialStability.faceVisiblePercentage,
        headShaking: bodyLanguageMetrics.facialStability.headShaking,
        excessiveHeadMovement: bodyLanguageMetrics.facialStability.excessiveHeadMovement,
        pacing: bodyLanguageMetrics.standingStability.pacing,
        unstablePosture: bodyLanguageMetrics.standingStability.unstablePosture,
        bodySway: bodyLanguageMetrics.standingStability.bodyMovementVariance,
        audienceFocusPercentage: bodyLanguageMetrics.eyeContact.audienceFocusPercentage
      }
      
      analysisService.setRawBodyLanguageMetrics(rawMetrics)
    }
    
    // Set body language timeline in analysis service
    analysisService.setBodyLanguageTimeline(timeline)
    analysisService.setConfidenceHistory(confidenceHistory)
    
    // Generate analysis
    const analysis = analysisService.generateAnalysis()
    setSpeechAnalysis(analysis)
    
    // Store analysis for report page
    localStorage.setItem('speechAnalysis', JSON.stringify(analysis))
    
    // Speak host outro
    await speakHostOutro()
    
    // Navigate to report
    navigate('/ai-public-speaking/report')
  }

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden">
      <AmbientBackground density={18} className="opacity-70" />
      <Lighting />

      {/* ---- Auditorium: stage on TOP, audience BELOW facing up ---- */}
      <div className="relative z-[15] flex flex-1 flex-col overflow-hidden">
        {/* Hidden video for pose detection */}
        <video
          ref={videoRef}
          className="hidden"
          playsInline
          muted
        />
        
        {/* stage anchored at the top */}
        <div className="shrink-0 pt-20 md:pt-24">
          <Stage />
        </div>

        {/* main seated crowd below the stage, receding downward */}
        <div className="relative mx-auto w-full max-w-6xl flex-1 px-4 pb-40">
          <Audience />
        </div>
      </div>

      {/* ---- Top status bar ---- */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-5">
        <div className="glass flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-medium text-white">
          <Radio className="h-4 w-4 text-primary" />
          AI Speech Arena
        </div>
      </div>

      {/* Host intro overlay */}
      <AnimatePresence>
        {arenaState === 'intro' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/60"
          >
            <div className="glass-strong rounded-3xl p-8 text-center max-w-md">
              <h2 className="text-2xl font-bold text-white mb-4">AI Host</h2>
              <p className="text-white/80">Introducing you to the stage...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Countdown overlay */}
      <AnimatePresence>
        {arenaState === 'countdown' && countdown !== null && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/60"
          >
            <div className="text-9xl font-bold text-white">
              {countdown === 0 ? 'START' : countdown}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* recording indicator */}
      <AnimatePresence>
        {arenaState === 'speaking' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute left-1/2 top-20 z-30 -translate-x-1/2"
          >
            <div className="glass-strong flex items-center gap-3 rounded-full px-5 py-2.5">
              <motion.span
                className="h-2.5 w-2.5 rounded-full bg-destructive"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              />
              <span className="text-sm font-medium">You are live on stage</span>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- Bottom controls ---- */}
      <div className="absolute inset-x-0 bottom-0 z-40 flex items-end justify-between px-6 pb-8 md:px-10">
        <GlowButton
          variant={arenaState === 'speaking' ? "glass" : "primary"}
          onClick={startSpeech}
          disabled={arenaState !== 'idle'}
          className="px-7 py-4"
        >
          <Mic className="h-5 w-5" />
          {arenaState === 'speaking' ? "Speaking…" : arenaState === 'idle' ? "Start Speech" : "Preparing..."}
        </GlowButton>

        <GlowButton
          variant="danger"
          onClick={endSpeech}
          disabled={arenaState !== 'speaking'}
          className="px-7 py-4"
        >
          <Square className="h-4 w-4 fill-current" />
          End Speech
        </GlowButton>
      </div>
    </main>
  )
}
