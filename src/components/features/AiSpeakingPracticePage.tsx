import { useEffect, useMemo, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Check, Languages, Mic, Sparkles, TrendingUp, Settings, ChevronDown, Play, Pause } from '../ui/icons'
import { FeatureShell, GlassPanel } from './FeatureShell'
import speakingApi, { getRecommendedDifficulty, updateLearningHistory } from '../../services/speakingApi'
import readingPracticeApi from '../../services/readingPracticeApi'

const weakWords = ['pronunciation', 'intelligence', 'consistent']

export function AiSpeakingPracticePage() {
  const [language, setLanguage] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [mode, setMode] = useState('')
  const [readingLines, setReadingLines] = useState<string[]>([])
  const [subject, setSubject] = useState('English reading')
  const [book, setBook] = useState('Future English Reader')
  const [page, setPage] = useState('42')
  const [active, setActive] = useState(false)
  const [line, setLine] = useState(0)
  const [sessions, setSessions] = useState(0)
  
  // Backend integration state
  const [subjects, setSubjects] = useState<any>(null)
  const [selectedDifficulty, setSelectedDifficulty] = useState('beginner')
  const [selectedMode, setSelectedMode] = useState('basic')
  const [currentContent, setCurrentContent] = useState<any>(null)
  const [currentSession, setCurrentSession] = useState<any>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
  const [audioChunks, setAudioChunks] = useState<Blob[]>([])
  const [feedback, setFeedback] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)
  
  // Advanced settings state
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Fetch recommended difficulty on mount
  useEffect(() => {
    fetchRecommendedDifficulty()
    fetchSubjects()
  }, [])

  const fetchSubjects = async () => {
    try {
      const data = await speakingApi.getSubjects()
      setSubjects(data.data)
    } catch (err) {
      console.error('Failed to fetch subjects:', err)
      setError('Failed to load subjects. Using mock data.')
    }
  }

  const fetchRecommendedDifficulty = async () => {
    try {
      const data = await getRecommendedDifficulty()
      if (data.success) {
        setSelectedDifficulty(data.data.difficulty)
        setSelectedMode(data.data.mode)
      }
    } catch (err) {
      console.error('Failed to fetch recommended difficulty:', err)
      // Fallback to beginner
      setSelectedDifficulty('beginner')
      setSelectedMode('basic')
    }
  }

  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(() => setLine((value) => (value + 1) % readingLines.length), 1800)
    return () => window.clearInterval(timer)
  }, [active])

  const stats = useMemo(
    () => ({
      pronunciation: feedback ? feedback.pronunciation_score : (active ? 88 + (line % 3) : 76),
      confidence: feedback ? feedback.confidence_score : (active ? 82 + (line % 4) : 70),
      fluency: feedback ? feedback.fluency_score : (active ? 79 + (line % 5) : 68),
      emotion: feedback ? feedback.tone_analysis?.emotion : (active ? (line % 2 ? 'Confident' : 'Neutral') : 'Ready'),
    }),
    [active, line, feedback]
  )

  const startPractice = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Create session using reading practice API (for Reading Practice session management)
      const sessionData = await readingPracticeApi.createSession(language, difficulty.toLowerCase(), mode.toLowerCase())
      setCurrentSession(sessionData.data)
      
      // Generate content using reading practice API (for 15-line generation)
      const contentData = await readingPracticeApi.generateContent(language, difficulty.toLowerCase(), mode.toLowerCase())
      setCurrentContent(contentData.data)
      
      // Update reading lines with generated content
      if (contentData.data.content) {
        if (Array.isArray(contentData.data.content)) {
          // Use the array of lines directly
          setReadingLines(contentData.data.content)
        } else {
          // Split string into lines
          const lines = contentData.data.content.split('.').filter((s: string) => s.trim())
          setReadingLines(lines)
        }
      }
      
      // Start microphone recording
      await startRecording()
      
      setActive(true)
    } catch (err) {
      console.error('Failed to start practice:', err)
      setError('Failed to start practice. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      const chunks: Blob[] = []
      
      recorder.ondataavailable = (e) => {
        chunks.push(e.data)
      }
      
      recorder.onstop = () => {
        setAudioChunks(chunks)
      }
      
      recorder.start()
      setMediaRecorder(recorder)
      mediaRecorderRef.current = recorder
      setIsRecording(true)
      setIsPaused(false)
      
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
      setIsRecording(false)
      setIsPaused(false)
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
      }
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const finishSession = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Stop recording
      stopRecording()
      
      // Wait a moment for recording to stop
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Create audio blob from chunks
      if (audioChunks.length > 0 && currentSession) {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' })
        const audioFile = new File([audioBlob], 'recording.webm', { type: 'audio/webm' })
        
        // Upload and analyze audio
        const transcriptionData = await speakingApi.analyzeAudio(currentSession.id, audioFile)
        
        // Generate feedback
        const feedbackData = await speakingApi.generateFeedback(currentSession.id)
        setFeedback(feedbackData.data)
        
        // Update session
        await speakingApi.updateSession(currentSession.id, {
          status: 'completed',
          overall_score: feedbackData.data.overall_score
        })
        
        // Update learning history
        await updateLearningHistory(
          currentSession.id,
          feedbackData.data.overall_score,
          recordingTime,
          currentContent?.word_count || 50
        )
      }
      
      // Save to localStorage with scores
      const row = {
        user_id: 'local-student',
        language,
        difficulty: difficulty || selectedDifficulty,
        mode: mode || selectedMode,
        subject,
        book_page: `${book} / page ${page}`,
        scores: stats,
        feedback: feedback ? [feedback.ai_feedback] : ['Speak slowly', 'Improve pronunciation of highlighted weak words'],
        timestamp: new Date().toISOString(),
      }
      const history = JSON.parse(localStorage.getItem('vibelearn_speaking_sessions') ?? '[]') as unknown[]
      history.unshift(row)
      localStorage.setItem('vibelearn_speaking_sessions', JSON.stringify(history.slice(0, 20)))
      setSessions((value) => value + 1)
      setActive(false)
      
      // Fetch new recommended difficulty for next session
      await fetchRecommendedDifficulty()
      
      // Reset state
      setCurrentSession(null)
      setCurrentContent(null)
      setFeedback(null)
      setAudioChunks([])
      setRecordingTime(0)
    } catch (err) {
      console.error('Failed to finish session:', err)
      setError('Failed to complete session. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Handle language change (no longer auto-starts)
  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage)
  }

  return (
    <FeatureShell
      eyebrow="Real-time voice intelligence"
      title="AI Speaking Practice"
      subtitle="A full immersive speaking practice workspace with live pronunciation, fluency, confidence, and emotion feedback."
    >
      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.25fr_0.85fr]">
        <GlassPanel className="p-5">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Languages className="h-6 w-6 text-cyan-200" />
              <h2 className="text-2xl font-black">Practice Setup</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
              className="rounded-full p-2 text-slate-400 transition hover:text-white"
              title="Advanced Settings"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>

          <div className="mb-5">
            <a
              href="/vibelearn_voice_page11.html"
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-6 py-4 text-lg font-black text-white shadow-lg shadow-cyan-500/25 transition hover:scale-105 hover:shadow-cyan-500/40"
            >
              <Mic className="h-6 w-6" />
              START SPEAKING NOW (CLICK MIC)
            </a>
          </div>
          
          <div className="grid gap-4">
            <label className="grid gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
              Language
              <select 
                value={language} 
                onChange={(event) => setLanguage(event.target.value)}
                disabled={loading || active}
                className="rounded-2xl border border-white bg-[#ffffff] px-4 py-3 text-sm text-slate-900 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Select a language...</option>
                <option>English</option>
                <option>Urdu</option>
                <option>Hindi</option>
                <option>Spanish</option>
                <option>French</option>
                <option>German</option>
                <option>Arabic</option>
                <option>Turkish</option>
                <option>Chinese</option>
                <option>Japanese</option>
              </select>
            </label>

            <label className="grid gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
              Difficulty
              <select 
                value={difficulty} 
                onChange={(event) => setDifficulty(event.target.value)}
                disabled={loading || active}
                className="rounded-2xl border border-white bg-[#ffffff] px-4 py-3 text-sm text-slate-900 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Select difficulty...</option>
                <option>Basic</option>
                <option>Intermediate</option>
                <option>Advanced</option>
                <option>Expert</option>
              </select>
            </label>

            <label className="grid gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
              Mode
              <select 
                value={mode} 
                onChange={(event) => setMode(event.target.value)}
                disabled={loading || active}
                className="rounded-2xl border border-white bg-[#ffffff] px-4 py-3 text-sm text-slate-900 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Select mode...</option>
                <option>Basic</option>
                <option>Intermediate</option>
                <option>Advanced</option>
                <option>Expert</option>
              </select>
            </label>

            <button
              type="button"
              onClick={startPractice}
              disabled={!language || !difficulty || !mode || loading || active}
              className="w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-emerald-600 px-6 py-4 text-lg font-black text-white shadow-lg shadow-emerald-500/25 transition hover:scale-105 hover:shadow-emerald-500/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? 'Generating...' : 'Start Reading Practice'}
            </button>

            {/* Advanced Settings - Collapsible */}
            {showAdvancedSettings && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="grid gap-4 border-t border-white/10 pt-4"
              >
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                  <ChevronDown className="h-4 w-4" />
                  Advanced Settings
                </div>
                
                <label className="grid gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                  Difficulty (Auto-selected based on performance)
                  <select value={selectedDifficulty} onChange={(event) => setSelectedDifficulty(event.target.value)} className="rounded-2xl border border-white bg-[#ffffff] px-4 py-3 text-sm text-slate-900 outline-none">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </label>
                
                <label className="grid gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                  Mode (Auto-selected based on performance)
                  <select value={selectedMode} onChange={(event) => setSelectedMode(event.target.value)} className="rounded-2xl border border-white bg-[#ffffff] px-4 py-3 text-sm text-slate-900 outline-none">
                    <option value="basic">Basic</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </label>
                
                <label className="grid gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                  Subject type
                  <select value={subject} onChange={(event) => setSubject(event.target.value)} className="rounded-2xl border border-white bg-[#ffffff] px-4 py-3 text-sm text-slate-900 outline-none">
                    <option>English reading</option>
                    <option>Urdu reading</option>
                    <option>Science reading</option>
                  </select>
                </label>
                
                <label className="grid gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                  Book name
                  <input value={book} onChange={(event) => setBook(event.target.value)} className="rounded-2xl border border-white bg-[#ffffff] px-4 py-3 text-sm normal-case tracking-normal text-slate-900 outline-none" />
                </label>
                
                <label className="grid gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                  Page number
                  <input value={page} onChange={(event) => setPage(event.target.value)} className="rounded-2xl border border-white bg-[#ffffff] px-4 py-3 text-sm normal-case tracking-normal text-slate-900 outline-none" />
                </label>
              </motion.div>
            )}
          </div>
          
          {!active && !loading && (
            <p className="mt-4 text-xs text-slate-400">
              💡 Select a language to start practicing. Difficulty adjusts automatically based on your performance.
            </p>
          )}
          
          {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
        </GlassPanel>

        <GlassPanel className="p-5">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-violet-200">{currentContent?.title || book} / page {currentSession?.current_page || 1}{currentSession?.total_pages && currentSession.total_pages > 1 ? ` of ${currentSession.total_pages}` : ''}</p>
              <h2 className="mt-1 text-2xl font-black">Digital Reader</h2>
            </div>
            <div className="flex items-center gap-3">
              {isRecording && (
                <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs font-bold text-red-300">
                  🔴 {formatTime(recordingTime)}
                </span>
              )}
              <span className="rounded-full bg-white border border-gray-200 px-3 py-1 text-xs font-bold text-gray-900">{language} / {subject} {isRecording && !isPaused && '🔴 Recording'}</span>
            </div>
          </div>
          <div className="rounded-[2rem] border border-white bg-[#ffffff] p-5 sm:p-7">
            <BookOpen className="mb-5 h-8 w-8 text-cyan-200" />
            <div className="grid gap-4">
              {readingLines.length > 0 ? readingLines.map((item: string, index: number) => (
                <motion.p
                  key={item}
                  animate={{
                    scale: active && line === index ? 1.02 : 1,
                    backgroundColor: active && line === index ? 'rgba(34,211,238,0.14)' : '#ffffff',
                  }}
                  className={`rounded-2xl border p-4 text-lg leading-8 ${
                    active && line === index
                      ? 'border-cyan-300/40 text-white shadow-[0_0_28px_rgba(34,211,238,0.16)]'
                      : 'border-gray-200 text-gray-900'
                  }`}
                >
                  {item.trim()}
                </motion.p>
              )) : (
                <div className="text-center text-gray-400 py-10">
                  <p>Select language, difficulty, and mode, then click "Start Reading Practice" to generate content.</p>
                </div>
              )}
            </div>
          </div>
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
            <span className="rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-900">
              Sessions saved: {sessions}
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
          ].map(([label, value]) => (
            <div key={label} className="mb-4">
              <div className="mb-2 flex justify-between text-sm font-bold">
                <span>{label}</span>
                <span className="text-cyan-200">{value}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400" animate={{ width: `${value}%` }} />
              </div>
            </div>
          ))}
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <p className="text-xs font-black uppercase tracking-widest text-gray-600">Emotion</p>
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
              <p className="mb-3 rounded-2xl border border-gray-200 bg-white p-4 text-sm font-semibold text-gray-900">
                <Check className="mr-2 inline h-4 w-4 text-emerald-300" />
                Overall score: {feedback.overall_score}%
              </p>
              {feedback.pronunciation_problems && feedback.pronunciation_problems.length > 0 && (
                <p className="mb-3 rounded-2xl border border-gray-200 bg-white p-4 text-sm font-semibold text-gray-900">
                  <Check className="mr-2 inline h-4 w-4 text-emerald-300" />
                  Pronunciation problems: {feedback.pronunciation_problems.map((p: any) => `"${p.word}" - ${p.issue}`).join(', ')}
                </p>
              )}
              <p className="mb-3 rounded-2xl border border-gray-200 bg-white p-4 text-sm font-semibold text-gray-900">
                <Check className="mr-2 inline h-4 w-4 text-emerald-300" />
                Speaking speed: {feedback.speaking_speed} words/minute
              </p>
              <p className="mb-3 rounded-2xl border border-gray-200 bg-white p-4 text-sm font-semibold text-gray-900">
                <Check className="mr-2 inline h-4 w-4 text-emerald-300" />
                Grammar accuracy: {feedback.sentence_accuracy}%
              </p>
              {feedback.strengths && feedback.strengths.length > 0 && (
                <p className="mb-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">
                  <Check className="mr-2 inline h-4 w-4 text-emerald-300" />
                  <strong>Strengths:</strong> {feedback.strengths.join(', ')}
                </p>
              )}
              {feedback.improvements && feedback.improvements.length > 0 && (
                <p className="mb-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
                  <Check className="mr-2 inline h-4 w-4 text-amber-300" />
                  <strong>Improve:</strong> {feedback.improvements.join(', ')}
                </p>
              )}
            </>
          ) : (
            ['Overall score: 86%', `Weak words: ${weakWords.join(', ')}`, 'Suggestion: pause after long sentences', 'Past performance: +12% fluency improvement'].map((item) => (
              <p key={item} className="mb-3 rounded-2xl border border-gray-200 bg-white p-4 text-sm font-semibold text-gray-900">
                <Check className="mr-2 inline h-4 w-4 text-emerald-300" />
                {item}
              </p>
            ))
          )}
        </GlassPanel>
        <GlassPanel className="p-5">
          <div className="mb-4 flex items-center gap-3">
            <TrendingUp className="h-6 w-6 text-cyan-200" />
            <h2 className="text-2xl font-black">Live Feedback</h2>
          </div>
          {feedback ? (
            <div className="mb-3 rounded-2xl border border-cyan-200 bg-cyan-50 p-4 text-sm font-semibold text-cyan-900">
              {feedback.ai_feedback}
            </div>
          ) : (
            ['Speak slowly', 'Improve pronunciation of this word', 'Your confidence is improving', 'Keep your tone steady'].map((item, index) => (
              <motion.div
                key={item}
                animate={{ opacity: active && index === line % 4 ? 1 : 0.64 }}
                className="mb-3 rounded-2xl border border-cyan-200 bg-cyan-50 p-4 text-sm font-semibold text-cyan-900"
              >
                {item}
              </motion.div>
            ))
          )}
          {feedback && feedback.practice_recommendations && (
            <div className="mt-3 rounded-2xl border border-violet-200 bg-violet-50 p-4 text-sm font-semibold text-violet-900">
              <strong>Recommendation:</strong> {feedback.practice_recommendations}
            </div>
          )}
        </GlassPanel>
      </div>
    </FeatureShell>
  )
}
