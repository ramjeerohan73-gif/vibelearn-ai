import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Check, Languages, Mic, Sparkles, TrendingUp, Play, Pause, ChevronLeft, ChevronRight, FileText, X, Star } from '../ui/icons'
import { FeatureShell, GlassPanel } from './FeatureShell'
import speakingApiV2 from '../../services/speakingApi.v2'

export function AiSpeakingPracticePageV2() {
  const [language, setLanguage] = useState('')
  const [difficulty, setDifficulty] = useState('basic')
  const [mode, setMode] = useState('basic')
  const [active, setActive] = useState(false)
  const [sessions, setSessions] = useState(0)
  
  // Session state
  const [currentSession, setCurrentSession] = useState<any>(null)
  const [currentContent, setCurrentContent] = useState<any>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [readingProgress, setReadingProgress] = useState(0)
  
  // Recording state
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [audioChunks, setAudioChunks] = useState<Blob[]>([])
  const [recordingTime, setRecordingTime] = useState(0)
  const [liveTranscript, setLiveTranscript] = useState('')
  
  // Analysis state
  const [feedback, setFeedback] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyReports, setHistoryReports] = useState<any[]>([])
  
  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const recognitionRef = useRef<any>(null)
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null)
  const languageSelectRef = useRef<HTMLSelectElement>(null)
  const digitalReaderRef = useRef<HTMLDivElement>(null)

  // Fetch profile on mount
  useEffect(() => {
    fetchProfile()
  }, [])

  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
      }
      mediaRecorderRef.current?.stream.getTracks().forEach((track) => track.stop())
      recognitionRef.current?.stop?.()
    }
  }, [])

  // Debug: Log computed styles
  useEffect(() => {
    const debugElement = (element: HTMLElement | null, name: string) => {
      if (!element) {
        console.log(`${name}: Element not found`)
        return
      }

      const styles = window.getComputedStyle(element)
      console.log(`=== ${name} ===`)
      console.log({
        className: element.className,
        background: styles.background,
        backgroundColor: styles.backgroundColor,
        color: styles.color,
        border: styles.border,
        opacity: styles.opacity,
        filter: styles.filter,
        backdropFilter: styles.backdropFilter,
      })

      // Trace ancestors
      console.log(`=== Ancestors of ${name} ===`)
      let current: HTMLElement | null = element.parentElement
      let depth = 0
      while (current && current !== document.body) {
        const ancestorStyles = window.getComputedStyle(current)
        console.log(`[${depth}] ${current.tagName}`, {
          className: current.className,
          backgroundColor: ancestorStyles.backgroundColor,
          background: ancestorStyles.background,
          opacity: ancestorStyles.opacity,
          filter: ancestorStyles.filter,
          backdropFilter: ancestorStyles.backdropFilter,
        })
        current = current.parentElement
        depth++
      }
    }

    // Delay to ensure DOM is fully rendered
    setTimeout(() => {
      debugElement(languageSelectRef.current, 'Language Select')
      debugElement(digitalReaderRef.current, 'Digital Reader Container')
    }, 1000)
  }, [])

  const fetchProfile = async () => {
    try {
      const data = await speakingApiV2.getProfile()
      setSessions(data.data.total_sessions || 0)
    } catch (err) {
      console.error('Failed to fetch profile:', err)
    }
  }

  const openHistory = async () => {
    setHistoryOpen(true)
    setHistoryLoading(true)
    setError(null)

    try {
      const data = await speakingApiV2.getHistory(20, 0)
      setHistoryReports(data.data || [])
      console.log('[SpeakingPractice UI] Previous reports loaded', data.data?.length || 0)
    } catch (err) {
      console.error('Failed to load previous reports:', err)
      setError(err instanceof Error ? err.message : 'Could not load previous reports.')
    } finally {
      setHistoryLoading(false)
    }
  }

  const startPractice = async () => {
    if (!language) {
      setError('Please select a language')
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      console.log('[SpeakingPractice UI] Starting practice', { language, difficulty, mode })
      const startData = await speakingApiV2.startSession(language, difficulty, mode)
      setCurrentContent(startData.data.content)
      setCurrentSession(startData.data.session)
      
      setTotalPages(startData.data.session.total_pages || startData.data.content.total_pages || 1)
      setCurrentPage(1)
      setReadingProgress(0)
      
      // Start microphone recording
      await startRecording()
      
      setActive(true)
    } catch (err) {
      console.error('Failed to start practice:', err)
      setError(err instanceof Error ? err.message : 'Could not start practice. Check backend, auth, and OpenRouter configuration.')
    } finally {
      setLoading(false)
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      const chunks: Blob[] = []
      audioChunksRef.current = chunks
      setLiveTranscript('')
      
      recorder.ondataavailable = (e) => {
        chunks.push(e.data)
      }
      
      recorder.onstop = () => {
        setAudioChunks(chunks)
        audioChunksRef.current = chunks
      }
      
      recorder.start()
      mediaRecorderRef.current = recorder
      setIsRecording(true)
      setIsPaused(false)
      startSpeechRecognition()
      
      // Start recording timer
      setRecordingTime(0)
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)
    } catch (err) {
      console.error('Failed to start recording:', err)
      setError('Failed to access microphone. Please allow microphone access.')
    }
  }

  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      console.warn('[SpeakingPractice Speech] Browser speech recognition is not available')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = language === 'Spanish' ? 'es-ES' : language === 'Hindi' ? 'hi-IN' : language === 'Urdu' ? 'ur-PK' : 'en-US'
    recognition.onresult = (event: any) => {
      let transcript = ''
      for (let index = 0; index < event.results.length; index++) {
        transcript += event.results[index][0].transcript
      }
      setLiveTranscript(transcript.trim())
    }
    recognition.onerror = (event: any) => {
      console.warn('[SpeakingPractice Speech] Recognition error', event.error)
    }
    recognitionRef.current = recognition
    recognition.start()
  }

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause()
      setIsPaused(true)
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
      }
    }
  }

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume()
      setIsPaused(false)
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop())
      recognitionRef.current?.stop?.()
      setIsRecording(false)
      setIsPaused(false)
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
      }
    }
  }

  const stopRecordingAndGetBlob = async () => {
    const recorder = mediaRecorderRef.current
    if (!recorder || recorder.state === 'inactive') {
      return audioChunksRef.current.length ? new Blob(audioChunksRef.current, { type: 'audio/webm' }) : null
    }

    const stopped = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        setAudioChunks(audioChunksRef.current)
        resolve(blob)
      }
    })

    stopRecording()
    return stopped
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleNextPage = async () => {
    if (!currentSession || currentPage >= totalPages) return
    
    try {
      await speakingApiV2.nextPage(currentSession.id)
      setCurrentPage(prev => prev + 1)
      const newProgress = Math.round(((currentPage + 1) / totalPages) * 100)
      setReadingProgress(newProgress)
    } catch (err) {
      console.error('Failed to navigate to next page:', err)
    }
  }

  const handlePreviousPage = async () => {
    if (!currentSession || currentPage <= 1) return
    
    try {
      await speakingApiV2.previousPage(currentSession.id)
      setCurrentPage(prev => prev - 1)
      const newProgress = Math.round(((currentPage - 1) / totalPages) * 100)
      setReadingProgress(newProgress)
    } catch (err) {
      console.error('Failed to navigate to previous page:', err)
    }
  }

  const finishSession = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const audioBlob = await stopRecordingAndGetBlob()
      const expectedText = Array.isArray(currentContent?.content)
        ? currentContent.content.join('\n')
        : currentContent?.content || ''

      if (audioBlob && audioBlob.size > 0 && currentSession) {
        const audioFile = new File([audioBlob], 'recording.webm', { type: 'audio/webm' })
        
        // Upload and analyze audio
        const analysisData = await speakingApiV2.uploadAndAnalyze(currentSession.id, audioFile, expectedText, liveTranscript)
        setFeedback(analysisData.data.analysis)
        
        // End session
        await speakingApiV2.endSession(
          currentSession.id,
          analysisData.data.analysis.overall_score,
          recordingTime,
          currentContent?.word_count || 50
        )
        
        // Save to localStorage
        const row = {
          user_id: 'local-student',
          language,
          level: currentSession.level,
          scores: analysisData.data.analysis,
          feedback: [analysisData.data.analysis.ai_feedback],
          timestamp: new Date().toISOString(),
        }
        const history = JSON.parse(localStorage.getItem('vibelearn_speaking_sessions') ?? '[]') as unknown[]
        history.unshift(row)
        localStorage.setItem('vibelearn_speaking_sessions', JSON.stringify(history.slice(0, 20)))
        setSessions((value) => value + 1)
      }
      
      setActive(false)
      setCurrentSession(null)
      setAudioChunks([])
      audioChunksRef.current = []
      setRecordingTime(0)
      setCurrentPage(1)
      setReadingProgress(0)
      
      // Fetch updated profile
      await fetchProfile()
    } catch (err) {
      console.error('Failed to finish session:', err)
      setError(err instanceof Error ? err.message : 'Could not analyze the session. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Handle language change - no auto-start
  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage)
  }

  const handleDifficultyChange = (newDifficulty: string) => {
    setDifficulty(newDifficulty)
  }

  const handleModeChange = (newMode: string) => {
    setMode(newMode)
  }

  const parseTone = (toneAnalysis: any) => {
    if (!toneAnalysis) return {}
    if (typeof toneAnalysis !== 'string') return toneAnalysis
    try {
      return JSON.parse(toneAnalysis)
    } catch {
      return {}
    }
  }

  const spokenWordSet = new Set(
    liveTranscript
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, '')
      .split(/\s+/)
      .filter(Boolean)
  )

  const renderHighlightedLine = (text: string) => text.split(/(\s+)/).map((part, index) => {
    const normalized = part.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
    if (!normalized || !spokenWordSet.has(normalized)) {
      return part
    }

    return (
      <span key={`${part}-${index}`} className="rounded bg-cyan-300/20 px-0.5 text-cyan-50">
        {part}
      </span>
    )
  })

  const stats = feedback ? {
    pronunciation: feedback.pronunciation_score,
    confidence: feedback.confidence_score,
    fluency: feedback.fluency_score,
    grammar: feedback.grammar_score,
    vocabulary: feedback.vocabulary_score,
    overall: feedback.overall_score,
    emotion: feedback.tone_analysis?.emotion || 'Ready'
  } : {
    pronunciation: active ? 88 : 76,
    confidence: active ? 82 : 70,
    fluency: active ? 79 : 68,
    grammar: active ? 85 : 72,
    vocabulary: active ? 80 : 74,
    overall: active ? 83 : 74,
    emotion: active ? 'Confident' : 'Ready'
  }

  return (
    <FeatureShell
      eyebrow="Real-time voice intelligence"
      title="AI Speaking Practice"
      subtitle="A premium AI speaking coach with adaptive learning, real-time feedback, and personalized coaching."
    >
      <div className="mb-5 flex justify-center">
        <button
          type="button"
          onClick={openHistory}
          className="inline-flex items-center gap-2 rounded-2xl border border-cyan-300/25 bg-cyan-300/[0.08] px-5 py-3 text-sm font-black text-cyan-50 shadow-lg shadow-cyan-500/10 transition hover:bg-cyan-300/[0.14]"
        >
          <FileText className="h-5 w-5" />
          See Previous Reports
        </button>
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.25fr_0.85fr]">
        <GlassPanel className="p-5">
          <div className="mb-5 flex items-center gap-3">
            <Languages className="h-6 w-6 text-cyan-200" />
            <h2 className="text-2xl font-black">Practice Setup</h2>
          </div>
          
          <div className="grid gap-4">
            <label className="grid gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
              Select Language
              <select
                ref={languageSelectRef}
                value={language}
                onChange={(event) => handleLanguageChange(event.target.value)}
                disabled={loading || active}
                className="rounded-2xl border border-white/10 bg-white px-4 py-3 text-sm text-white outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Choose a language...</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Spanish">Spanish</option>
                <option value="Urdu">Urdu</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Japanese">Japanese</option>
                <option value="Chinese">Chinese</option>
                <option value="Arabic">Arabic</option>
                <option value="Portuguese">Portuguese</option>
              </select>
            </label>
            <label className="grid gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
              Select Difficulty
              <select
                value={difficulty}
                onChange={(event) => handleDifficultyChange(event.target.value)}
                disabled={loading || active}
                className="rounded-2xl border border-white/10 bg-white px-4 py-3 text-sm text-white outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="basic">Basic</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
            </label>
            <label className="grid gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
              Select Mode
              <select
                value={mode}
                onChange={(event) => handleModeChange(event.target.value)}
                disabled={loading || active}
                className="rounded-2xl border border-white/10 bg-white px-4 py-3 text-sm text-white outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="basic">Basic</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
            </label>
          </div>
          
          {!active && !loading && (
            <>
              <button
                type="button"
                onClick={startPractice}
                disabled={!language}
                className="mt-4 w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-cyan-600 px-5 py-3 text-sm font-black text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Start Reading Practice
              </button>
              <p className="mt-4 text-xs text-slate-400">
                💡 Select language, difficulty, and mode, then click "Start Reading Practice" to begin.
              </p>
            </>
          )}
          
          {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
          
          {active && (
            <div className="mt-4 rounded-2xl border border-violet-300/20 bg-violet-300/10 p-4">
              <p className="text-xs font-black uppercase tracking-widest text-violet-100">Current Level</p>
              <p className="mt-1 text-lg font-black text-white capitalize">{currentSession?.level || 'Beginner'}</p>
              <p className="mt-1 text-xs text-slate-300">Auto-adjusted based on your performance</p>
            </div>
          )}
        </GlassPanel>

        <GlassPanel className="p-5">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-violet-200">
                {currentContent?.title || 'Digital Reader'} / Page {currentPage}{totalPages > 1 ? ` of ${totalPages}` : ''}
              </p>
              <h2 className="mt-1 text-2xl font-black">Digital Reader</h2>
            </div>
            <div className="flex items-center gap-3">
              {isRecording && (
                <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs font-bold text-red-300">
                  🔴 {formatTime(recordingTime)}
                </span>
              )}
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-300">
                {language} {isRecording && !isPaused && '🔴 Recording'}
              </span>
            </div>
          </div>

          {active && liveTranscript && (
            <div className="mb-4 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.055] p-3 text-xs font-semibold text-cyan-50">
              {liveTranscript}
            </div>
          )}

          {/* Progress Bar */}
          {totalPages > 1 && (
            <div className="mb-4">
              <div className="mb-2 flex justify-between text-xs font-bold text-slate-400">
                <span>Progress</span>
                <span>{readingProgress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div 
                  className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400" 
                  animate={{ width: `${readingProgress}%` }} 
                />
              </div>
            </div>
          )}

          <div ref={digitalReaderRef} className="rounded-[2rem] border border-white/10 bg-white p-5 sm:p-7">
            <BookOpen className="mb-5 h-8 w-8 text-cyan-200" />
            <div className="grid gap-4">
              {currentContent?.content ? (
                Array.isArray(currentContent.content) ? (
                  currentContent.content.map((line: string, index: number) => (
                    <motion.p
                      key={index}
                      animate={{
                        scale: active && index === currentPage - 1 ? 1.02 : 1,
                        backgroundColor: active && index === currentPage - 1 ? 'rgba(34,211,238,0.14)' : 'rgba(255,255,255,0.035)',
                      }}
                      className={`rounded-2xl border p-4 text-lg leading-8 ${
                        active && index === currentPage - 1
                          ? 'border-cyan-300/40 text-white shadow-[0_0_28px_rgba(34,211,238,0.16)]'
                          : 'border-white/10 text-slate-300'
                      }`}
                    >
                      {renderHighlightedLine(line)}
                    </motion.p>
                  ))
                ) : (
                  <motion.p
                    animate={{
                      scale: active ? 1.02 : 1,
                      backgroundColor: active ? 'rgba(34,211,238,0.14)' : 'rgba(255,255,255,0.035)',
                    }}
                    className={`rounded-2xl border p-4 text-lg leading-8 ${
                      active
                        ? 'border-cyan-300/40 text-white shadow-[0_0_28px_rgba(34,211,238,0.16)]'
                        : 'border-white/10 text-slate-300'
                    }`}
                  >
                    {renderHighlightedLine(currentContent.content)}
                  </motion.p>
                )
              ) : (
                <p className="text-slate-400">Select your options and click "Start Reading Practice" to begin.</p>
              )}
            </div>
          </div>

          {/* Page Navigation */}
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handlePreviousPage}
                disabled={currentPage <= 1}
                className="rounded-full p-2 text-white transition hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <span className="text-sm font-bold text-slate-300">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={handleNextPage}
                disabled={currentPage >= totalPages}
                className="rounded-full p-2 text-white transition hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            {active && (
              <>
                {isPaused ? (
                  <button 
                    type="button" 
                    onClick={resumeRecording} 
                    className="rounded-2xl bg-gradient-to-r from-emerald-400 to-emerald-600 px-5 py-3 text-sm font-black text-white"
                  >
                    <Play className="mr-2 inline h-4 w-4" />
                    Resume
                  </button>
                ) : (
                  <button 
                    type="button" 
                    onClick={pauseRecording} 
                    className="rounded-2xl bg-gradient-to-r from-amber-400 to-amber-600 px-5 py-3 text-sm font-black text-white"
                  >
                    <Pause className="mr-2 inline h-4 w-4" />
                    Pause
                  </button>
                )}
              </>
            )}
            <button 
              type="button" 
              onClick={finishSession} 
              disabled={!active || loading}
              className="rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-950 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : active ? 'End Session' : 'Finish Reading'}
            </button>
            <span className="rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-3 text-sm font-bold text-slate-300">
              Sessions: {sessions}
            </span>
          </div>
        </GlassPanel>

        <GlassPanel className="p-5">
          <div className="mb-5 flex items-center gap-3">
            <Mic className="h-6 w-6 text-cyan-200" />
            <h2 className="text-2xl font-black">Analysis Panel</h2>
          </div>
          <div className="mb-5 grid h-28 place-items-center rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.055]">
            <div className="flex h-16 items-end gap-1">
              {Array.from({ length: 22 }).map((_, index) => (
                <motion.span
                  key={index}
                  className="w-1.5 rounded-full bg-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.8)]"
                  animate={{ height: active ? [14, 54 - (index % 8) * 3, 18] : 12 }}
                  transition={{ duration: 0.65, repeat: active ? Infinity : 0, delay: index * 0.025 }}
                />
              ))}
            </div>
          </div>
          {[
            ['Pronunciation', stats.pronunciation],
            ['Confidence', stats.confidence],
            ['Fluency', stats.fluency],
            ['Grammar', stats.grammar],
            ['Vocabulary', stats.vocabulary],
          ].map(([label, value]) => (
            <div key={label} className="mb-4">
              <div className="mb-2 flex justify-between text-sm font-bold">
                <span>{label}</span>
                <span className="text-cyan-200">{value}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400" animate={{ width: `${value}%` }} />
              </div>
            </div>
          ))}
          <div className="rounded-2xl border border-violet-300/20 bg-violet-300/10 p-4">
            <p className="text-xs font-black uppercase tracking-widest text-violet-100">Emotion</p>
            <p className="mt-1 text-2xl font-black">{stats.emotion}</p>
          </div>
        </GlassPanel>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <GlassPanel className="p-5">
          <div className="mb-4 flex items-center gap-3">
            <Sparkles className="h-6 w-6 text-violet-200" />
            <h2 className="text-2xl font-black">Session Result</h2>
          </div>
          {feedback ? (
            <>
              <p className="mb-3 rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-semibold text-slate-200">
                <Check className="mr-2 inline h-4 w-4 text-emerald-300" />
                Overall score: {feedback.overall_score}%
              </p>
              {feedback.pronunciation_problems && feedback.pronunciation_problems.length > 0 && (
                <p className="mb-3 rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-semibold text-slate-200">
                  <Check className="mr-2 inline h-4 w-4 text-amber-300" />
                  Pronunciation problems: {feedback.pronunciation_problems.map((p: any) => `"${p.word}"`).join(', ')}
                </p>
              )}
              <p className="mb-3 rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-semibold text-slate-200">
                <Check className="mr-2 inline h-4 w-4 text-emerald-300" />
                Speaking speed: {feedback.speaking_speed} words/minute
              </p>
              <p className="mb-3 rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-semibold text-slate-200">
                <Check className="mr-2 inline h-4 w-4 text-emerald-300" />
                Grammar accuracy: {feedback.sentence_accuracy}%
              </p>
              {feedback.strengths && feedback.strengths.length > 0 && (
                <p className="mb-3 rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.055] p-4 text-sm font-semibold text-emerald-50">
                  <Check className="mr-2 inline h-4 w-4 text-emerald-300" />
                  <strong>Strengths:</strong> {feedback.strengths.join(', ')}
                </p>
              )}
              {feedback.improvements && feedback.improvements.length > 0 && (
                <p className="mb-3 rounded-2xl border border-amber-300/20 bg-amber-300/[0.055] p-4 text-sm font-semibold text-amber-50">
                  <Check className="mr-2 inline h-4 w-4 text-amber-300" />
                  <strong>Improve:</strong> {feedback.improvements.join(', ')}
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-400">Complete a session to see detailed results.</p>
          )}
        </GlassPanel>
        <GlassPanel className="p-5">
          <div className="mb-4 flex items-center gap-3">
            <TrendingUp className="h-6 w-6 text-cyan-200" />
            <h2 className="text-2xl font-black">AI Coach Feedback</h2>
          </div>
          {feedback ? (
            <div className="mb-3 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.055] p-4 text-sm font-semibold text-cyan-50">
              {feedback.ai_feedback}
            </div>
          ) : (
            <p className="text-sm text-slate-400">Complete a session to receive personalized coaching feedback.</p>
          )}
          {feedback && feedback.practice_recommendations && (
            <div className="mt-3 rounded-2xl border border-violet-300/15 bg-violet-300/[0.055] p-4 text-sm font-semibold text-violet-50">
              <strong>Recommendation:</strong> {feedback.practice_recommendations}
            </div>
          )}
        </GlassPanel>
      </div>

      {historyOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 px-4 py-8 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="max-h-[86vh] w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-slate-950 shadow-2xl shadow-cyan-500/10"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-cyan-200" />
                <h2 className="text-xl font-black text-white">Previous Reports</h2>
              </div>
              <button type="button" onClick={() => setHistoryOpen(false)} className="rounded-full p-2 text-slate-300 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[72vh] overflow-y-auto p-5">
              {historyLoading ? (
                <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-sm font-semibold text-slate-300">Loading reports...</p>
              ) : historyReports.length === 0 ? (
                <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-sm font-semibold text-slate-300">No previous reports yet.</p>
              ) : (
                <div className="grid gap-4">
                  {historyReports.map((report) => {
                    const tone = parseTone(report.tone_analysis)
                    const overall = Math.round(report.result_overall_score || report.overall_score || 0)

                    return (
                      <div key={report.id} className="rounded-2xl border border-white/10 bg-white/[0.055] p-4">
                        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-200">{report.reading_topic || 'Speaking Practice'}</p>
                            <h3 className="mt-1 text-lg font-black text-white">{report.reading_title || `${report.language} Report`}</h3>
                            <p className="mt-1 text-xs text-slate-400">
                              {new Date(report.started_at || report.created_at).toLocaleString()} / {report.language} / {report.level} / {Math.round((report.duration_seconds || 0) / 60)} min
                            </p>
                          </div>
                          <div className="flex items-center gap-2 rounded-2xl bg-cyan-300/[0.1] px-4 py-2 text-cyan-50">
                            <Star className="h-5 w-5 text-amber-200" />
                            <span className="text-xl font-black">{overall}%</span>
                          </div>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
                          {[
                            ['Pronunciation', report.pronunciation_score],
                            ['Confidence', report.confidence_score],
                            ['Grammar', report.grammar_score],
                            ['Vocabulary', report.vocabulary_score],
                            ['Fluency', report.fluency_score],
                            ['Emotion', tone.emotion || 'Ready'],
                          ].map(([label, value]) => (
                            <div key={label} className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
                              <p className="mt-1 text-sm font-black text-white">{typeof value === 'number' ? `${Math.round(value)}%` : value}</p>
                            </div>
                          ))}
                        </div>

                        {report.ai_feedback && (
                          <p className="mt-3 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.055] p-3 text-sm font-semibold text-cyan-50">
                            {report.ai_feedback}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </FeatureShell>
  )
}
