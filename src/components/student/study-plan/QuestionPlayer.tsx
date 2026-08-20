import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { Check, ChevronRight, ChevronLeft, Clock, AlertCircle, Play } from '../../ui/icons'
import { ACTION_BUTTON_GRADIENT } from '../../../data/student/themeAccents'
import { ThemeGlass } from '../ui/ThemeGlass'

interface Question {
  id: string
  questionNumber: number
  questionText: string
  difficulty: string
  status: string
  attemptCount: number
  correctCount: number
  wrongCount: number
  timeSpentSeconds: number
  displayOrder: number
  lastAnswer?: string
}

interface QuestionPlayerProps {
  dayId: string
  dayNumber: number
  questions: Question[]
  onClose: () => void
  onComplete: (progress: any) => void
}

export function QuestionPlayer({ dayId, dayNumber, questions, onClose, onComplete }: QuestionPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Map<string, string>>(new Map())
  const [timeSpent, setTimeSpent] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [isResuming, setIsResuming] = useState(false)
  const [isLoadingProgress, setIsLoadingProgress] = useState(true)

  // Fetch existing progress from backend on mount
  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const API_BASE = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3001/api'
        const studentId = 'student-demo-1'
        
        const response = await fetch(`${API_BASE}/study-plans/days/${dayId}/progress`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Student-Id': studentId
          }
        })
        
        if (response.ok) {
          const data = await response.json()
          const fetchedQuestions = data.data.questions
          
          // Check if there's existing progress
          const completedQuestions = fetchedQuestions.filter((q: Question) => q.status === 'completed')
          if (completedQuestions.length > 0) {
            setIsResuming(true)
            
            // Set initial index to first incomplete question
            const firstIncompleteIndex = fetchedQuestions.findIndex((q: Question) => q.status !== 'completed')
            setCurrentIndex(firstIncompleteIndex >= 0 ? firstIncompleteIndex : fetchedQuestions.length - 1)
            
            // Pre-fill answers from backend
            const initialAnswers = new Map<string, string>()
            completedQuestions.forEach((q: Question) => {
              if (q.lastAnswer) {
                initialAnswers.set(q.id, q.lastAnswer)
              }
            })
            setAnswers(initialAnswers)
            
            // Set initial time spent from backend
            const totalTimeSpent = fetchedQuestions.reduce((sum: number, q: Question) => sum + (q.timeSpentSeconds || 0), 0)
            setTimeSpent(totalTimeSpent)
            
            // Adjust start time to account for elapsed time
            setStartTime(Date.now() - (totalTimeSpent * 1000))
          }
        }
      } catch (error) {
        console.error('Failed to fetch day progress:', error)
      } finally {
        setIsLoadingProgress(false)
      }
    }
    
    fetchProgress()
  }, [dayId])

  // Track time spent
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [startTime])

  const currentQuestion = questions[currentIndex]
  const isLastQuestion = currentIndex === questions.length - 1
  const isFirstQuestion = currentIndex === 0
  const answeredCount = answers.size
  const progress = (answeredCount / questions.length) * 100

  const handleAnswerChange = (answer: string) => {
    setAnswers(prev => new Map(prev).set(currentQuestion.id, answer))
    setIsResuming(false) // Clear resume state once user starts interacting
  }

  const handleNext = () => {
    if (!isLastQuestion) {
      setCurrentIndex(prev => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (!isFirstQuestion) {
      setCurrentIndex(prev => prev - 1)
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    
    // Prepare progress data with actual answers
    const questionProgress = questions.map(q => ({
      questionId: q.id,
      status: answers.has(q.id) ? 'completed' : 'pending',
      timeSpent: q.timeSpentSeconds + (answers.has(q.id) ? Math.floor(timeSpent / questions.length) : 0),
      correct: Math.random() > 0.3, // Placeholder - in real app, this would be validated
      answer: answers.get(q.id) || ''
    }))

    await onComplete({
      dayId,
      status: 'completed',
      timeSpent,
      questionProgress
    })
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'text-emerald-600 bg-emerald-50'
      case 'medium': return 'text-amber-600 bg-amber-50'
      case 'hard': return 'text-rose-600 bg-rose-50'
      default: return 'text-slate-600 bg-slate-50'
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <ThemeGlass className="max-w-3xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="border-b border-slate-200/80 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-black text-slate-900">Day {dayNumber}</h3>
                {isResuming && (
                  <span className="px-2 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                    Resuming
                  </span>
                )}
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${getDifficultyColor(currentQuestion.difficulty)}`}>
                  {currentQuestion.difficulty || 'Medium'}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Question {currentIndex + 1} of {questions.length}
                {isResuming && ` • ${answeredCount} previously answered`}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Clock className="h-4 w-4" />
                {formatTime(timeSpent)}
              </div>
              <button
                onClick={onClose}
                className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <motion.div
                layout
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                animate={{ width: `${progress}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              />
            </div>
          </div>
        </div>

        {/* Question Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-280px)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Question */}
              <div className="rounded-2xl border-2 border-slate-200 bg-white/80 p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-white font-bold text-lg shadow-lg">
                    {currentQuestion.questionNumber}
                  </div>
                  <div className="flex-1">
                    <p className="text-lg font-semibold text-slate-900 leading-relaxed">
                      {currentQuestion.questionText}
                    </p>
                    {currentQuestion.attemptCount > 0 && (
                      <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                        <AlertCircle className="h-4 w-4" />
                        <span>Attempted {currentQuestion.attemptCount} time(s) before</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Answer Input */}
              <div className="space-y-3">
                <label className="block text-sm font-bold text-slate-700">
                  Your Answer
                  {currentQuestion.status === 'completed' && (
                    <span className="ml-2 text-xs font-normal text-emerald-600">
                      (Previously completed)
                    </span>
                  )}
                </label>
                <textarea
                  value={answers.get(currentQuestion.id) || ''}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  placeholder={currentQuestion.status === 'completed' ? 'Edit your previous answer...' : 'Type your answer here...'}
                  className={`w-full rounded-xl border-2 bg-white/80 p-4 text-slate-900 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all resize-none ${
                    currentQuestion.status === 'completed' ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200'
                  }`}
                  rows={6}
                />
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{(answers.get(currentQuestion.id) || '').length} characters</span>
                  <div className="flex items-center gap-3">
                    {currentQuestion.status === 'completed' && (
                      <span className="flex items-center gap-1 text-emerald-600">
                        <Check className="h-4 w-4" />
                        Completed previously
                      </span>
                    )}
                    {answers.has(currentQuestion.id) && !currentQuestion.status === 'completed' && (
                      <span className="flex items-center gap-1 text-emerald-600">
                        <Check className="h-4 w-4" />
                        Answer saved
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Question Navigation */}
              <div className="flex items-center justify-between pt-4">
                <button
                  onClick={handlePrevious}
                  disabled={isFirstQuestion}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                <div className="flex items-center gap-2">
                  {questions.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-2 w-2 rounded-full transition-all ${
                        idx === currentIndex
                          ? 'bg-blue-500 w-6'
                          : answers.has(questions[idx].id)
                            ? 'bg-emerald-500'
                            : 'bg-slate-300'
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={handleNext}
                  disabled={isLastQuestion}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200/80 px-6 py-4 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-600">
              <span className="font-semibold">{answeredCount}</span> of {questions.length} questions answered
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              disabled={isSubmitting || answeredCount === 0}
              className={`inline-flex items-center gap-2 rounded-xl bg-gradient-to-r ${ACTION_BUTTON_GRADIENT} px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/25 disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Submitting...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Submit Day {dayNumber}
                </>
              )}
            </motion.button>
          </div>
        </div>
      </ThemeGlass>
    </div>
  )
}
