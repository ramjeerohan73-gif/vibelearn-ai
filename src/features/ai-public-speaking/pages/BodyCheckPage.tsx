import { motion } from "framer-motion"
import {
  ArrowRight,
  PersonStanding,
  ScanFace,
  Hand,
  Footprints,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react"
import { AmbientBackground } from "../components/AmbientBackground"
import { GlowButton } from "../components/GlowButton"
import { useEffect, useRef, useState } from "react"
import { getCameraManager, cleanupCameraManager, CameraStatus } from "../utils/camera"
import { getPoseDetector, cleanupPoseDetector } from "../utils/poseDetection"
import { getReadinessValidator, cleanupReadinessValidator, ReadinessStatus } from "../utils/readinessValidator"

// DEMO MODE: Set to false to re-enable full detection system
const DEMO_MODE = false

type Check = {
  title: string
  icon: LucideIcon
  desc: string
}

const checks: Check[] = [
  {
    title: "Shoulder",
    icon: PersonStanding,
    desc: "Relax and level your shoulders for an open, confident posture.",
  },
  {
    title: "Face",
    icon: ScanFace,
    desc: "Soften your expression and keep a natural, engaging gaze.",
  },
  {
    title: "Leg",
    icon: Footprints,
    desc: "Stand grounded with balanced weight across both feet.",
  },
  {
    title: "Hand",
    icon: Hand,
    desc: "Loosen your hands, ready for purposeful, natural gestures.",
  },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
}
const item = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
  },
}

export function BodyCheckPage() {
  const renderTimestamp = Date.now()
  console.log(`[LIFECYCLE] Component render started at ${renderTimestamp}`)
  
  const navigate = (path: string) => {
    window.history.pushState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const videoRef = useRef<HTMLVideoElement>(null)
  const previewVideoRef = useRef<HTMLVideoElement>(null)
  const frameCountRef = useRef(0)
  
  const videoRefCallback = (node: HTMLVideoElement | null) => {
    const timestamp = Date.now()
    console.log(`[LIFECYCLE] videoRef callback at ${timestamp} (${timestamp - renderTimestamp}ms after render) - node:`, !!node)
    videoRef.current = node
  }
  
  const previewVideoRefCallback = (node: HTMLVideoElement | null) => {
    const timestamp = Date.now()
    console.log(`[LIFECYCLE] previewVideoRef callback at ${timestamp} (${timestamp - renderTimestamp}ms after render) - node:`, !!node)
    previewVideoRef.current = node
  }
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('idle')
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const [readinessStates, setReadinessStates] = useState({
    shoulder: 'detecting' as ReadinessStatus,
    face: 'detecting' as ReadinessStatus,
    hand: 'detecting' as ReadinessStatus,
    leg: 'detecting' as ReadinessStatus,
  })
  const [isButtonEnabled, setIsButtonEnabled] = useState(false)
  
  // Debug state
  const [debugInfo, setDebugInfo] = useState({
    cameraStatus: cameraStatus,
    videoPlaying: false,
    mediapipeRunning: false,
    faceDetected: false,
    shoulderDetected: false,
    handDetected: false,
    legDetected: false,
    humanValidationPassed: false,
    currentConfidence: 0,
    currentReadinessState: {
      shoulder: 'detecting' as ReadinessStatus,
      face: 'detecting' as ReadinessStatus,
      hand: 'detecting' as ReadinessStatus,
      leg: 'detecting' as ReadinessStatus,
    },
    framesProcessed: 0,
    lastPoseResult: null as any,
  })

  // Demo mode: Auto-enable everything
  useEffect(() => {
    if (DEMO_MODE) {
      setReadinessStates({
        shoulder: 'ready',
        face: 'ready',
        hand: 'ready',
        leg: 'ready',
      })
      setIsButtonEnabled(true)
      setDebugInfo(prev => ({
        ...prev,
        faceDetected: true,
        shoulderDetected: true,
        handDetected: true,
        legDetected: true,
        humanValidationPassed: true,
        currentReadinessState: {
          shoulder: 'ready',
          face: 'ready',
          hand: 'ready',
          leg: 'ready',
        },
      }))
    }
  }, [])

  useEffect(() => {
    let mounted = true
    let animationFrameId: number | null = null
    let lastDetectionTime = 0
    const detectionInterval = 100 // Detect every 100ms (10 FPS)

    const initializeCamera = async () => {
      if (!mounted) return

      // In demo mode, only initialize camera, skip detection
      if (DEMO_MODE) {
        setIsInitializing(true)
        setCameraStatus('requesting')
        const cameraManager = getCameraManager()
        const cameraState = await cameraManager.requestPermission()

        if (!mounted) {
          cameraManager.stop()
          return
        }

        if (cameraState.status === 'denied') {
          setCameraStatus('denied')
          setCameraError(cameraState.error || 'Camera permission denied. Please enable camera access to continue.')
          return
        }

        console.log('[BodyCheckPage] Demo mode: Initializing camera only')
        console.log('[BodyCheckPage] Camera state:', cameraState.status)
        console.log('[BodyCheckPage] videoRef.current:', !!videoRef.current)
        console.log('[BodyCheckPage] previewVideoRef.current:', !!previewVideoRef.current)
        
        if (videoRef.current && previewVideoRef.current) {
          console.log('[BodyCheckPage] Demo mode: Both video refs available, attaching stream...')
          cameraManager.attachToVideo(videoRef.current)
          cameraManager.attachToVideo(previewVideoRef.current)
          
          // Wait for video metadata to load
          videoRef.current.onloadedmetadata = async () => {
            console.log('[BodyCheckPage] Demo mode: Video metadata loaded')
            if (!mounted) return
            
            await cameraManager.startVideo()
            console.log('[BodyCheckPage] Demo mode: Video playback started')
            setCameraStatus('active')
            setDebugInfo(prev => ({ ...prev, cameraStatus: 'active', videoPlaying: true }))
            setIsInitializing(false)
          }
        } else {
          console.error('[BodyCheckPage] Demo mode: Video refs not available')
          setCameraStatus('error')
          setCameraError('Failed to initialize camera. Please refresh the page.')
        }
        return
      }

      // Normal mode: Full detection pipeline
      setIsInitializing(true)
      setCameraStatus('requesting')
      setDebugInfo(prev => ({ ...prev, cameraStatus: 'requesting' }))
      const cameraManager = getCameraManager()

      const cameraState = await cameraManager.requestPermission()

      if (!mounted) {
        cameraManager.stop()
        return
      }

      if (cameraState.status === 'denied') {
        setCameraStatus('denied')
        setDebugInfo(prev => ({ ...prev, cameraStatus: 'denied' }))
        setCameraError(cameraState.error || 'Camera permission denied. Please enable camera access to continue.')
        return
      }

      console.log('[BodyCheckPage] STAGE 1: Camera permission granted - Status:', cameraState.status)
      console.log('[BodyCheckPage] STAGE 2: Checking video refs - videoRef.current:', !!videoRef.current, 'previewVideoRef.current:', !!previewVideoRef.current)
      
      // Both video refs should now be available since we removed conditional rendering
      if (videoRef.current && previewVideoRef.current) {
        console.log('[BodyCheckPage] STAGE 3: previewVideoRef.current exists - Both video refs available')
        console.log('[BodyCheckPage] STAGE 4: Attaching stream to BOTH video elements...')
        cameraManager.attachToVideo(videoRef.current)
        cameraManager.attachToVideo(previewVideoRef.current)
        console.log('[BodyCheckPage] STAGE 4 COMPLETE: Stream attached to both video elements')
        
        // Wait for video metadata to load
        videoRef.current.onloadedmetadata = async () => {
          console.log('[BodyCheckPage] STAGE 5: video.onloadedmetadata fired - Dimensions:', videoRef.current?.videoWidth, 'x', videoRef.current?.videoHeight)
          console.log('[BodyCheckPage] STAGE 5: Video readyState:', videoRef.current?.readyState)
          
          if (!mounted) return
          
          console.log('[BodyCheckPage] STAGE 6: Starting video.play()...')
          await cameraManager.startVideo()
          console.log('[BodyCheckPage] STAGE 6 COMPLETE: video.play() resolved successfully')
          setCameraStatus('active')
          setDebugInfo(prev => ({ ...prev, cameraStatus: 'active' }))
          setIsInitializing(false)
          
          // Add playing event listener
          if (videoRef.current) {
            videoRef.current.onplaying = () => {
              console.log('[BodyCheckPage] Video playing event fired')
              if (mounted) {
                setDebugInfo(prev => ({
                  ...prev,
                  videoPlaying: true,
                }))
              }
            }
          }
          
          // Check if video is actually playing
          setTimeout(() => {
            if (mounted && videoRef.current) {
              const isPlaying = !videoRef.current.paused && !videoRef.current.ended
              setDebugInfo(prev => ({
                ...prev,
                videoPlaying: isPlaying,
              }))
              console.log('[BodyCheckPage] Video playing check:', isPlaying, 'paused:', videoRef.current.paused, 'ended:', videoRef.current.ended)
            }
          }, 500)

          // Initialize pose detection
          console.log('[BodyCheckPage] STAGE 7: Initializing MediaPipe pose detector...')
          const poseDetector = getPoseDetector()
          await poseDetector.initialize()
          console.log('[BodyCheckPage] STAGE 7 COMPLETE: MediaPipe initialized successfully')
          setDebugInfo(prev => ({ ...prev, mediapipeRunning: true }))

          const readinessValidator = getReadinessValidator()

          // Set up status change callbacks
          readinessValidator.onStatusChange('shoulder', (status) => {
            if (mounted) {
              console.log('[BodyCheckPage] Shoulder status changed:', status)
              setReadinessStates(prev => ({ ...prev, shoulder: status }))
              setDebugInfo(prev => ({
                ...prev,
                currentReadinessState: { ...prev.currentReadinessState, shoulder: status }
              }))
            }
          })
          readinessValidator.onStatusChange('face', (status) => {
            if (mounted) {
              console.log('[BodyCheckPage] Face status changed:', status)
              setReadinessStates(prev => ({ ...prev, face: status }))
              setDebugInfo(prev => ({
                ...prev,
                currentReadinessState: { ...prev.currentReadinessState, face: status }
              }))
            }
          })
          readinessValidator.onStatusChange('hand', (status) => {
            if (mounted) {
              console.log('[BodyCheckPage] Hand status changed:', status)
              setReadinessStates(prev => ({ ...prev, hand: status }))
              setDebugInfo(prev => ({
                ...prev,
                currentReadinessState: { ...prev.currentReadinessState, hand: status }
              }))
            }
          })
          readinessValidator.onStatusChange('leg', (status) => {
            if (mounted) {
              console.log('[BodyCheckPage] Leg status changed:', status)
              setReadinessStates(prev => ({ ...prev, leg: status }))
              setDebugInfo(prev => ({
                ...prev,
                currentReadinessState: { ...prev.currentReadinessState, leg: status }
              }))
            }
          })

          // Set up pose detection callback
          poseDetector.onResults((results: any) => {
            frameCountRef.current += 1
            const frameCount = frameCountRef.current
            const timestamp = Date.now()
            console.log(`[FRAME ${frameCount}] Timestamp: ${timestamp}, Landmarks: ${results.poseLandmarks?.length || 0}`)
            
            if (!mounted) return

            if (mounted) {
              setDebugInfo(prev => ({
                ...prev,
                mediapipeRunning: true,
                lastPoseResult: results.poseLandmarks ? 'detected' : 'none',
                framesProcessed: frameCount,
              }))
            }

            if (!results.poseLandmarks) {
              console.log(`[FRAME ${frameCount}] No pose landmarks detected`)
              return
            }

            console.log(`[FRAME ${frameCount}] Landmark data - Nose: ${results.poseLandmarks[0]?.visibility?.toFixed(2)}, Left Shoulder: ${results.poseLandmarks[11]?.visibility?.toFixed(2)}, Right Shoulder: ${results.poseLandmarks[12]?.visibility?.toFixed(2)}, Left Wrist: ${results.poseLandmarks[15]?.visibility?.toFixed(2)}, Right Wrist: ${results.poseLandmarks[16]?.visibility?.toFixed(2)}, Left Hip: ${results.poseLandmarks[23]?.visibility?.toFixed(2)}, Right Hip: ${results.poseLandmarks[24]?.visibility?.toFixed(2)}, Left Ankle: ${results.poseLandmarks[27]?.visibility?.toFixed(2)}, Right Ankle: ${results.poseLandmarks[28]?.visibility?.toFixed(2)}`)
            
            const detection = poseDetector.detect(results.poseLandmarks)
            console.log(`[FRAME ${frameCount}] COMPLETE DetectionResult:`, JSON.stringify(detection, null, 2))
            
            readinessValidator.update(detection.detected)
            console.log(`[FRAME ${frameCount}] After readinessValidator.update - Face: ${readinessStates.face}, Shoulder: ${readinessStates.shoulder}, Hand: ${readinessStates.hand}, Leg: ${readinessStates.leg}`)

            if (mounted) {
              setDebugInfo(prev => {
                const newState = {
                  ...prev,
                  faceDetected: detection.detected.face,
                  shoulderDetected: detection.detected.leftShoulder && detection.detected.rightShoulder,
                  handDetected: detection.detected.leftHand && detection.detected.rightHand,
                  legDetected: detection.detected.leftLeg && detection.detected.rightLeg,
                  humanValidationPassed: poseDetector.hasSufficientMovement(),
                  currentConfidence: detection.confidence,
                  currentReadinessState: readinessStates,
                }
                console.log(`[FRAME ${frameCount}] React state update - FaceDetected: ${newState.faceDetected}, ShoulderDetected: ${newState.shoulderDetected}, HandDetected: ${newState.handDetected}, LegDetected: ${newState.legDetected}`)
                return newState
              })

              const allReady = readinessValidator.getAllReady()
              console.log('[BodyCheckPage] All ready check:', allReady, '- Face:', readinessStates.face, 'Shoulders:', readinessStates.shoulder, 'Hands:', readinessStates.hand, 'Legs:', readinessStates.leg)
              setIsButtonEnabled(allReady)
            }
          })

          // Set up optimized detection loop
          const detectLoop = async (timestamp: number) => {
            if (!mounted || !videoRef.current) {
              console.log('[DETECTION LOOP] Stopped - not mounted or no video')
              return
            }

            // Throttle detection to avoid excessive CPU usage
            if (timestamp - lastDetectionTime < detectionInterval) {
              animationFrameId = requestAnimationFrame(detectLoop)
              return
            }

            lastDetectionTime = timestamp
            console.log(`[DETECTION LOOP] Processing frame at ${timestamp}, lastDetectionTime: ${lastDetectionTime}`)

            try {
              if (videoRef.current.readyState >= 2) {
                console.log(`[DETECTION LOOP] Sending video to poseDetector, readyState: ${videoRef.current.readyState}`)
                await poseDetector.send(videoRef.current)
                console.log(`[DETECTION LOOP] poseDetector.send completed`)
              } else {
                console.log('[DETECTION LOOP] Video not ready, readyState:', videoRef.current.readyState)
              }
            } catch (error) {
              console.error('[DETECTION LOOP] Pose detection error:', error)
            }

            console.log(`[DETECTION LOOP] Scheduling next frame`)
            animationFrameId = requestAnimationFrame(detectLoop)
          }

          console.log('[BodyCheckPage] STAGE 8 COMPLETE: Detection loop started')
          animationFrameId = requestAnimationFrame(detectLoop)
        }
      } else {
        console.error('[BodyCheckPage] Video refs not available', {
          videoRef: !!videoRef.current,
          previewVideoRef: !!previewVideoRef.current
        })
        setCameraStatus('error')
        setCameraError('Failed to initialize video elements. Please refresh the page.')
      }
    }

    initializeCamera()

    return () => {
      mounted = false
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
      }
      cleanupCameraManager()
      cleanupPoseDetector()
      cleanupReadinessValidator()
    }
  }, [])

  const getReadinessStatus = (title: string): ReadinessStatus => {
    const key = title.toLowerCase() as keyof typeof readinessStates
    return readinessStates[key] || 'not-ready'
  }

  const getReadinessText = (status: ReadinessStatus): string => {
    switch (status) {
      case 'ready':
        return 'Ready'
      case 'detecting':
        return 'Detecting...'
      case 'not-ready':
      default:
        return 'Not Ready'
    }
  }

  const getReadinessColor = (status: ReadinessStatus): string => {
    switch (status) {
      case 'ready':
        return 'text-green-400'
      case 'detecting':
        return 'text-yellow-400'
      case 'not-ready':
      default:
        return 'text-gray-400'
    }
  }

  const getCardBorderColor = (status: ReadinessStatus): string => {
    switch (status) {
      case 'ready':
        return 'ring-green-500/50 shadow-[0_0_30px_-8px_rgba(34,197,94,0.4)]'
      case 'detecting':
        return 'ring-yellow-500/30'
      case 'not-ready':
      default:
        return 'ring-primary/0'
    }
  }

  const getCardBackground = (status: ReadinessStatus): string => {
    switch (status) {
      case 'ready':
        return 'bg-green-500/10'
      case 'detecting':
        return 'bg-yellow-500/5'
      case 'not-ready':
      default:
        return ''
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-16">
      <AmbientBackground density={28} />

      {/* Hidden video element for pose detection (separate from preview) - MUST MOUNT FIRST */}
      <video
        ref={videoRef}
        className="hidden"
        playsInline
        muted
      />

      {/* Camera preview for students - MUST MOUNT BEFORE INITIALIZATION */}
      <div
        className={`relative z-10 mb-8 rounded-3xl overflow-hidden shadow-2xl ring-1 ring-primary/30 ${cameraStatus !== 'active' ? 'hidden' : ''}`}
        style={{ width: '320px', height: '240px' }}
      >
        <video
          ref={previewVideoRef}
          className="w-full h-full object-cover transform scale-x-[-1]"
          playsInline
          muted
          autoPlay
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs font-medium text-white/90">Camera Active</span>
        </div>
      </div>

      {/* Initializing state */}
      {isInitializing && cameraStatus !== 'denied' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative z-10 mb-8 flex items-center gap-3 text-white/80"
        >
          <div className="h-6 w-6 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          <span className="text-sm">Initializing camera and detection...</span>
        </motion.div>
      )}

      {/* Camera permission denied message */}
      {cameraStatus === 'denied' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-20 glass rounded-2xl p-6 max-w-md text-center"
        >
          <ShieldCheck className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Camera Required</h3>
          <p className="text-white/80 text-sm">{cameraError}</p>
        </motion.div>
      )}

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 flex w-full max-w-6xl flex-col items-center"
      >
        <motion.span
          variants={item}
          className="glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white"
        >
          <ShieldCheck className="h-4 w-4 text-primary" />
          Pre-Speech Body Inspection
        </motion.span>

        <motion.h1
          variants={item}
          className="text-balance text-center text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl"
        >
          Prepare Yourself Before{" "}
          <span className="text-gradient">Your Speech</span>
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-5 max-w-2xl text-pretty text-center text-lg leading-relaxed text-white"
        >
          Run a quick posture and presence check so you walk on stage calm,
          balanced, and camera-ready.
        </motion.p>

        <div className="mt-14 grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {checks.map((c, i) => {
            const status = getReadinessStatus(c.title)
            return (
              <motion.div
                key={c.title}
                variants={item}
                whileHover={{ y: -8 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`group glass relative overflow-hidden rounded-3xl p-7 transition-all duration-500 ${getCardBackground(status)} ${getCardBorderColor(status)}`}
              >
                {/* glowing border on hover */}
                <div className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 [background:radial-gradient(120%_120%_at_50%_0%,oklch(0.62_0.2_270_/_0.22),transparent_60%)]" />
                <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-primary/0 transition-all duration-500 group-hover:ring-primary/40 group-hover:shadow-[0_0_40px_-8px_oklch(0.62_0.2_270_/_0.6)]" />

                <div className="relative flex flex-col items-start gap-5">
                  <div className={`relative flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-500 ${status === 'ready' ? 'bg-green-500/20 ring-1 ring-green-500/50' : 'bg-[linear-gradient(135deg,oklch(0.5_0.18_260_/_0.35),oklch(0.5_0.2_300_/_0.25))] ring-1 ring-primary/30'}`}>
                    <c.icon className={`h-8 w-8 transition-colors duration-500 ${status === 'ready' ? 'text-green-400' : 'text-primary'}`} strokeWidth={1.6} />
                    {status === 'ready' && (
                      <motion.div
                        className="absolute inset-0 rounded-2xl bg-green-500/20"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                      />
                    )}
                    {status !== 'ready' && (
                      <motion.span
                        className="absolute inset-0 rounded-2xl ring-1 ring-primary/40"
                        animate={{ opacity: [0.2, 0.7, 0.2], scale: [1, 1.12, 1] }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          delay: i * 0.4,
                          ease: "easeInOut",
                        }}
                      />
                    )}
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-white">
                      {c.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/80">
                      {c.desc}
                    </p>
                  </div>

                  <div className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-white transition-all duration-500 ${status === 'ready' ? 'bg-green-500/20' : 'bg-primary/10'}`}>
                    <span className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${status === 'ready' ? 'bg-green-400 shadow-[0_0_8px_rgba(34,197,94,0.8)]' : status === 'detecting' ? 'bg-yellow-400' : 'bg-gray-400'}`} />
                    <span className={getReadinessColor(status)}>
                      {getReadinessText(status)}
                    </span>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        <motion.div variants={item} className="mt-14">
          <GlowButton
            onClick={() => navigate("/ai-public-speaking/arena")}
            className="px-10 py-5 text-lg"
            disabled={!isButtonEnabled}
          >
            {isButtonEnabled ? (
              <>
                {"Let's Get Started"}
                <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              </>
            ) : (
              <>
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Detecting...
                </span>
              </>
            )}
          </GlowButton>
          {!isButtonEnabled && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 text-center text-sm text-white/60"
            >
              Please ensure all body parts are visible in the camera
            </motion.p>
          )}
        </motion.div>
      </motion.div>
    </main>
  )
}
