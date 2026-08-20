import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { PhoneOff } from '../../ui/icons'
import { VOICE_LANGUAGES } from '../../../data/student/languages'
import { AudioWaveform } from './AudioWaveform'

export function VoiceCallScreen() {
  const voicePhase = 'call'
  const voiceConfig = { gender: 'male' as const, language: 'en-US' }
  const activeTutorSession = { id: 'local_session' }
  const recordTutorInteraction = (_score: number, _micActiveMs: number) => {}
  const endVoiceCall = (_data: any) => {}
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [interactionScore, setInteractionScore] = useState(0)
  const [micActiveMs, setMicActiveMs] = useState(0)
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    if (voicePhase !== 'call') return undefined

    const startedAt = Date.now()
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [voicePhase])

  useEffect(() => {
    if (voicePhase !== 'call' || !activeTutorSession) return undefined

    let cancelled = false
    let audioContext: AudioContext | null = null
    let analyser: AnalyserNode | null = null
    let rafId = 0
    const data = new Uint8Array(128)
    let localScore = 0
    let localMicActiveMs = 0
    let lastActiveAt = 0

    async function startMicTracking() {
      try {
        streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (cancelled || !streamRef.current) return

        audioContext = new AudioContext()
        const source = audioContext.createMediaStreamSource(streamRef.current)
        analyser = audioContext.createAnalyser()
        analyser.fftSize = 256
        source.connect(analyser)

        const sample = () => {
          if (!analyser) return
          analyser.getByteTimeDomainData(data)
          const volume =
            data.reduce((sum, value) => sum + Math.abs(value - 128), 0) / data.length

          if (volume > 8) {
            const now = Date.now()
            const activeDelta = lastActiveAt ? Math.min(now - lastActiveAt, 350) : 250
            lastActiveAt = now
            localMicActiveMs += activeDelta
            localScore = Math.min(100, localScore + 1)
            setMicActiveMs(localMicActiveMs)
            setInteractionScore(localScore)
            recordTutorInteraction(localScore, localMicActiveMs)
          }

          rafId = window.requestAnimationFrame(sample)
        }

        sample()
      } catch {
        setInteractionScore(0)
      }
    }

    startMicTracking()

    return () => {
      cancelled = true
      window.cancelAnimationFrame(rafId)
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
      void audioContext?.close()
    }
  }, [activeTutorSession, recordTutorInteraction, voicePhase])

  if (voicePhase !== 'call') return null

  const genderLabel =
    voiceConfig.gender.charAt(0).toUpperCase() + voiceConfig.gender.slice(1)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 text-white"
    >
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-2 text-sm font-medium text-violet-300"
        >
          AI Voice Tutor · Live
        </motion.p>
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-1 text-2xl font-bold"
        >
          {genderLabel} Voice ·{' '}
          {VOICE_LANGUAGES.find((l) => l.value === voiceConfig.language)?.label ??
            voiceConfig.language}
        </motion.h2>
        <p className="mb-12 text-sm text-slate-400">
          Listening and verifying real interaction...
        </p>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/5 px-8 py-10 backdrop-blur-xl"
        >
          <AudioWaveform />
        </motion.div>

        {activeTutorSession && (
          <div className="mt-6 grid w-full max-w-lg grid-cols-3 gap-3 text-center text-xs font-bold text-slate-200">
            <span className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
              {elapsedSeconds}s live
            </span>
            <span className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
              score {interactionScore}
            </span>
            <span className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
              mic {Math.round(micActiveMs / 1000)}s
            </span>
          </div>
        )}

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => endVoiceCall({ interactionScore, micActiveMs })}
          className="mt-14 flex items-center gap-2 rounded-full bg-red-500 px-8 py-4 text-sm font-bold shadow-lg shadow-red-500/40"
        >
          <PhoneOff className="h-5 w-5" />
          End Call
        </motion.button>
      </div>
    </motion.div>
  )
}
