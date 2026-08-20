import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Topic {
  title: string
  subject: string
  category?: string
  data: {
    definition: string
    importance?: string
    process_steps?: string[]
    equations?: string[]
    key_points: string[]
    extra_knowledge?: string
  }
}

interface Question {
  id: number
  question: string
  expectedAnswer: string
  source: string
}

interface AnswerResult {
  questionId: number
  question: string
  studentAnswer: string
  expectedAnswer: string
  status: 'correct' | 'incorrect' | 'partial'
  explanation: string
}

export function TopicSelfAssessmentPage() {
  const [topic, setTopic] = useState<Topic | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [showResults, setShowResults] = useState(false)
  const [results, setResults] = useState<AnswerResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load topic from sessionStorage
    const topicData = sessionStorage.getItem('currentAssessmentTopic')
    if (topicData) {
      const parsedTopic = JSON.parse(topicData)
      setTopic(parsedTopic)
      generateQuestions(parsedTopic)
    }
    setLoading(false)
  }, [])

  const generateQuestions = (topicData: Topic) => {
    const generatedQuestions: Question[] = []
    let questionId = 1

    // Generate question from definition
    if (topicData.data.definition) {
      generatedQuestions.push({
        id: questionId++,
        question: `What is the definition of ${topicData.title}?`,
        expectedAnswer: topicData.data.definition,
        source: 'definition'
      })
    }

    // Generate question from importance
    if (topicData.data.importance) {
      generatedQuestions.push({
        id: questionId++,
        question: `Why is ${topicData.title} important?`,
        expectedAnswer: topicData.data.importance,
        source: 'importance'
      })
    }

    // Generate questions from key points
    topicData.data.key_points.forEach((point, index) => {
      if (questionId <= 10) {
        generatedQuestions.push({
          id: questionId++,
          question: `What is one key point about ${topicData.title}? (Point ${index + 1})`,
          expectedAnswer: point,
          source: 'key_points'
        })
      }
    })

    // Generate questions from process steps
    if (topicData.data.process_steps && topicData.data.process_steps.length > 0) {
      topicData.data.process_steps.forEach((step, index) => {
        if (questionId <= 10) {
          generatedQuestions.push({
            id: questionId++,
            question: `Explain step ${index + 1} in the process of ${topicData.title}.`,
            expectedAnswer: step,
            source: 'process_steps'
          })
        }
      })
    }

    // Generate questions from equations
    if (topicData.data.equations && topicData.data.equations.length > 0) {
      topicData.data.equations.forEach((equation, index) => {
        if (questionId <= 10) {
          generatedQuestions.push({
            id: questionId++,
            question: `What is equation ${index + 1} related to ${topicData.title}?`,
            expectedAnswer: equation,
            source: 'equations'
          })
        }
      })
    }

    // Generate question from extra knowledge
    if (topicData.data.extra_knowledge && questionId <= 10) {
      generatedQuestions.push({
        id: questionId++,
        question: `What additional information do you know about ${topicData.title}?`,
        expectedAnswer: topicData.data.extra_knowledge,
        source: 'extra_knowledge'
      })
    }

    // Ensure exactly 10 questions
    while (generatedQuestions.length < 10 && topicData.data.key_points.length > 0) {
      const randomPoint = topicData.data.key_points[Math.floor(Math.random() * topicData.data.key_points.length)]
      generatedQuestions.push({
        id: questionId++,
        question: `Explain another key aspect of ${topicData.title}.`,
        expectedAnswer: randomPoint,
        source: 'key_points'
      })
    }

    setQuestions(generatedQuestions.slice(0, 10))
  }

  const handleAnswerChange = (questionId: number, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }))
  }

  const evaluateAnswers = () => {
    const evaluationResults: AnswerResult[] = []

    questions.forEach(question => {
      const studentAnswer = answers[question.id] || ''
      const result = evaluateSingleAnswer(studentAnswer, question.expectedAnswer)
      
      evaluationResults.push({
        questionId: question.id,
        question: question.question,
        studentAnswer: studentAnswer,
        expectedAnswer: question.expectedAnswer,
        status: result.status,
        explanation: result.explanation
      })
    })

    setResults(evaluationResults)
    setShowResults(true)
  }

  const evaluateSingleAnswer = (studentAnswer: string, expectedAnswer: string): { status: 'correct' | 'incorrect' | 'partial', explanation: string } => {
    if (!studentAnswer.trim()) {
      return {
        status: 'incorrect',
        explanation: 'No answer provided.'
      }
    }

    const studentLower = studentAnswer.toLowerCase().trim()
    const expectedLower = expectedAnswer.toLowerCase().trim()

    // Extract key words from expected answer
    const expectedWords = expectedLower.split(/\s+/).filter(word => word.length > 3)
    const studentWords = studentLower.split(/\s+/)

    // Count matching key words
    let matchCount = 0
    expectedWords.forEach(word => {
      if (studentWords.some(sw => sw.includes(word) || word.includes(sw))) {
        matchCount++
      }
    })

    const matchPercentage = expectedWords.length > 0 ? (matchCount / expectedWords.length) * 100 : 0

    if (matchPercentage >= 70) {
      return {
        status: 'correct',
        explanation: 'Your answer captures the key concepts correctly.'
      }
    } else if (matchPercentage >= 40) {
      return {
        status: 'partial',
        explanation: `Your answer includes some correct concepts (${matchPercentage.toFixed(0)}% match). Try to include more key terms.`
      }
    } else {
      return {
        status: 'incorrect',
        explanation: 'Your answer does not match the expected key concepts. Review the lesson content.'
      }
    }
  }

  const calculateScore = () => {
    const correctCount = results.filter(r => r.status === 'correct').length
    const partialCount = results.filter(r => r.status === 'partial').length
    const totalScore = correctCount + (partialCount * 0.5)
    return {
      correct: correctCount,
      partial: partialCount,
      total: Math.round(totalScore * 10) / 10,
      percentage: Math.round((totalScore / 10) * 100)
    }
  }

  const getPerformanceLabel = (percentage: number): string => {
    if (percentage >= 90) return 'Excellent'
    if (percentage >= 75) return 'Good'
    if (percentage >= 60) return 'Average'
    return 'Needs Improvement'
  }

  const handleBack = () => {
    window.history.back()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading assessment...</p>
        </div>
      </div>
    )
  }

  if (!topic) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">No topic data found.</p>
          <button
            onClick={handleBack}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  if (showResults) {
    const score = calculateScore()
    const performance = getPerformanceLabel(score.percentage)

    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors shadow-sm mb-6"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Topic
          </button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-8 mb-6"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Assessment Results</h1>
            <p className="text-gray-600 mb-6">{topic.title}</p>

            <div className="grid grid-cols-3 gap-6 mb-8">
              <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
                <div className="text-4xl font-bold text-green-600 mb-2">{score.correct} / 10</div>
                <div className="text-sm text-gray-600">Score</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl">
                <div className="text-4xl font-bold text-blue-600 mb-2">{score.percentage}%</div>
                <div className="text-sm text-gray-600">Percentage</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
                <div className="text-2xl font-bold text-purple-600 mb-2">{performance}</div>
                <div className="text-sm text-gray-600">Performance</div>
              </div>
            </div>
          </motion.div>

          <div className="space-y-4">
            {results.map((result, index) => (
              <motion.div
                key={result.questionId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`bg-white rounded-xl shadow-sm p-6 border-l-4 ${
                  result.status === 'correct' ? 'border-green-500' :
                  result.status === 'partial' ? 'border-yellow-500' :
                  'border-red-500'
                }`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <span className="text-2xl">
                    {result.status === 'correct' ? '✅' :
                     result.status === 'partial' ? '🟡' :
                     '❌'}
                  </span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">Question {result.questionId}</h3>
                    <p className="text-gray-700 mb-2">{result.question}</p>
                  </div>
                </div>

                <div className="ml-8 space-y-3">
                  <div>
                    <span className="text-sm font-medium text-gray-600">Your Answer:</span>
                    <p className="text-gray-800 mt-1 bg-gray-50 p-3 rounded-lg">{result.studentAnswer || 'No answer provided'}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Expected Answer:</span>
                    <p className="text-gray-800 mt-1 bg-green-50 p-3 rounded-lg">{result.expectedAnswer}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Feedback:</span>
                    <p className={`mt-1 ${
                      result.status === 'correct' ? 'text-green-700' :
                      result.status === 'partial' ? 'text-yellow-700' :
                      'text-red-700'
                    }`}>{result.explanation}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={handleBack}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors shadow-sm mb-6"
        >
          <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Topic
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-8 mb-6"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Topic Self-Assessment</h1>
          <p className="text-gray-600 mb-4">{topic.title}</p>
          <p className="text-sm text-gray-500">Answer all 10 questions to test your understanding. You can answer in any order.</p>
        </motion.div>

        <div className="space-y-6 mb-8">
          {questions.map((question, index) => (
            <motion.div
              key={question.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <h3 className="font-semibold text-gray-900 mb-3">
                Question {question.id}
              </h3>
              <p className="text-gray-700 mb-4">{question.question}</p>
              <textarea
                value={answers[question.id] || ''}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                placeholder="Type your answer here..."
                className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              />
            </motion.div>
          ))}
        </div>

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={evaluateAnswers}
          className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
        >
          <span className="text-xl">✅</span>
          Done Test
        </motion.button>
      </div>
    </div>
  )
}
