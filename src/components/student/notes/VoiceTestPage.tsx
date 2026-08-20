import { useState, useEffect } from 'react'
import { getNeuralTTSService } from '../../../services/neuralTTSService'

interface Topic {
  id: number
  title: string
  subject: string
  category: string
  data: {
    definition: string
    key_points: string[]
    equations: string[]
    process_steps: string[]
    importance: string
    extra_knowledge: string
    full_content: string
  }
}

interface Question {
  id: number
  question: string
  expectedKeywords: string[]
  context: string
}

export function VoiceTestPage() {
  const [topic, setTopic] = useState<Topic | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [isListening, setIsListening] = useState(false)
  const [userAnswer, setUserAnswer] = useState('')
  const [evaluation, setEvaluation] = useState<{ correct: boolean; feedback: string } | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [score, setScore] = useState(0)
  const [results, setResults] = useState<{ question: string; correct: boolean; feedback: string }[]>([])

  const neuralTTSService = getNeuralTTSService()

  useEffect(() => {
    // Load topic from sessionStorage
    const storedTopic = sessionStorage.getItem('testTopic')
    if (storedTopic) {
      const parsedTopic = JSON.parse(storedTopic) as Topic
      setTopic(parsedTopic)
      generateQuestions(parsedTopic)
    }
  }, [])

  const generateQuestions = (topicData: Topic) => {
    const generatedQuestions: Question[] = []
    const { definition, key_points, extra_knowledge, process_steps, equations } = topicData.data

    // Question 1: Definition
    if (definition) {
      generatedQuestions.push({
        id: 1,
        question: `What is ${topicData.title}?`,
        expectedKeywords: extractKeywords(definition),
        context: definition
      })
    }

    // Questions 2-4: Key points
    key_points.slice(0, 3).forEach((point, index) => {
      generatedQuestions.push({
        id: index + 2,
        question: `Can you explain one important point about ${topicData.title}?`,
        expectedKeywords: extractKeywords(point),
        context: point
      })
    })

    // Question 5: Importance
    if (topicData.data.importance) {
      generatedQuestions.push({
        id: 5,
        question: `Why is ${topicData.title} important?`,
        expectedKeywords: extractKeywords(topicData.data.importance),
        context: topicData.data.importance
      })
    }

    // Question 6: Process step
    if (process_steps.length > 0) {
      generatedQuestions.push({
        id: 6,
        question: `How does ${topicData.title} work?`,
        expectedKeywords: extractKeywords(process_steps[0]),
        context: process_steps.join(' ')
      })
    }

    // Question 7: Equation
    if (equations.length > 0) {
      generatedQuestions.push({
        id: 7,
        question: `What are the key equations for ${topicData.title}?`,
        expectedKeywords: extractKeywords(equations[0]),
        context: equations.join(' ')
      })
    }

    // Questions 8-10: Additional knowledge and context
    if (extra_knowledge) {
      generatedQuestions.push({
        id: 8,
        question: `What additional information can you share about ${topicData.title}?`,
        expectedKeywords: extractKeywords(extra_knowledge),
        context: extra_knowledge
      })
    }

    // Fill remaining questions with key points if needed
    let remainingQuestions = 10 - generatedQuestions.length
    for (let i = 3; i < key_points.length && remainingQuestions > 0; i++) {
      generatedQuestions.push({
        id: generatedQuestions.length + 1,
        question: `What else should I know about ${topicData.title}?`,
        expectedKeywords: extractKeywords(key_points[i]),
        context: key_points[i]
      })
      remainingQuestions--
    }

    setQuestions(generatedQuestions.slice(0, 10))
  }

  const extractKeywords = (text: string): string[] => {
    // Extract important words from text (nouns, verbs, adjectives)
    const words = text.toLowerCase().split(/\s+/)
    const stopWords = ['the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'of', 'in', 'on', 'at', 'to', 'for', 'with', 'by', 'from', 'as', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'where', 'why', 'how', 'this', 'that', 'these', 'those', 'it', 'its', 'they', 'them', 'their', 'there', 'here']
    
    return words
      .filter(word => word.length > 3 && !stopWords.includes(word))
      .slice(0, 10) // Take top 10 keywords
  }

  const startListening = async () => {
    setIsListening(true)
    setUserAnswer('')
    setEvaluation(null)

    // Announce question
    const currentQuestion = questions[currentQuestionIndex]
    neuralTTSService.speak(
      `Please answer Question ${currentQuestionIndex + 1}. ${currentQuestion.question}`,
      {
        voice: neuralTTSService.selectBestFemaleVoice('en-US'),
        rate: 0.8,
        pitch: 1.0,
        volume: 1,
        language: 'en-US',
        gender: 'female',
        provider: 'browser'
      },
      () => {},
      () => {
        // Start speech recognition after question is spoken
        startSpeechRecognition()
      }
    )
  }

  const startSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      const recognition = new SpeechRecognition()
      
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = 'en-US'

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setUserAnswer(transcript)
        setIsListening(false)
        evaluateAnswer(transcript)
      }

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
        setUserAnswer('Could not hear your answer. Please try again.')
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognition.start()
    } else {
      setIsListening(false)
      setUserAnswer('Speech recognition is not supported in your browser.')
    }
  }

  const evaluateAnswer = (answer: string) => {
    const currentQuestion = questions[currentQuestionIndex]
    const answerLower = answer.toLowerCase()
    const contextLower = currentQuestion.context.toLowerCase()
    
    // Check if answer contains expected keywords
    const matchedKeywords = currentQuestion.expectedKeywords.filter(keyword => 
      answerLower.includes(keyword)
    )
    
    const keywordMatchRatio = matchedKeywords.length / Math.max(currentQuestion.expectedKeywords.length, 1)
    
    let correct = false
    let feedback = ''

    if (keywordMatchRatio >= 0.5) {
      correct = true
      feedback = 'Excellent answer! You explained the key concepts correctly.'
    } else if (keywordMatchRatio >= 0.3) {
      correct = false
      feedback = 'You explained the main idea but missed some important points. The correct answer includes: ' + currentQuestion.context.substring(0, 100) + '...'
    } else {
      correct = false
      feedback = 'That answer is not correct. The correct answer is: ' + currentQuestion.context.substring(0, 150) + '...'
    }

    setEvaluation({ correct, feedback })
    
    // Update score
    if (correct) {
      setScore(prev => prev + 1)
    }

    // Save result
    setResults(prev => [...prev, {
      question: currentQuestion.question,
      correct,
      feedback
    }])

    // Speak feedback
    neuralTTSService.speak(
      feedback,
      {
        voice: neuralTTSService.selectBestFemaleVoice('en-US'),
        rate: 0.8,
        pitch: 1.0,
        volume: 1,
        language: 'en-US',
        gender: 'female',
        provider: 'browser'
      }
    )
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
      setUserAnswer('')
      setEvaluation(null)
    } else {
      setShowResults(true)
    }
  }

  const handleBackToTopic = () => {
    window.history.pushState({}, '', '/notes-learning')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  if (!topic) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading test...</p>
        </div>
      </div>
    )
  }

  if (showResults) {
    const percentage = (score / questions.length) * 100
    let performance = 'Needs Improvement'
    if (percentage >= 80) performance = 'Excellent'
    else if (percentage >= 60) performance = 'Good'

    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={handleBackToTopic}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors shadow-sm mb-8"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Topic
          </button>

          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Test Results</h1>
            
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-50 rounded-xl p-6">
                <p className="text-gray-600 mb-2">Overall Score</p>
                <p className="text-4xl font-bold text-gray-900">{score} / {questions.length}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-6">
                <p className="text-gray-600 mb-2">Percentage</p>
                <p className="text-4xl font-bold text-gray-900">{percentage.toFixed(0)}%</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-6">
                <p className="text-gray-600 mb-2">Correct Answers</p>
                <p className="text-4xl font-bold text-green-600">{score}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-6">
                <p className="text-gray-600 mb-2">Incorrect Answers</p>
                <p className="text-4xl font-bold text-red-600">{questions.length - score}</p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 mb-8">
              <p className="text-white text-xl font-semibold">Performance: {performance}</p>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-4">Question Review</h2>
            <div className="space-y-4">
              {results.map((result, index) => (
                <div key={index} className={`border rounded-xl p-4 ${result.correct ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {result.correct ? (
                      <span className="text-green-600 text-xl">✅</span>
                    ) : (
                      <span className="text-red-600 text-xl">❌</span>
                    )}
                    <p className="font-semibold text-gray-900">Question {index + 1}</p>
                  </div>
                  <p className="text-gray-700 mb-2">{result.question}</p>
                  <p className="text-sm text-gray-600">{result.feedback}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={handleBackToTopic}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors shadow-sm mb-8"
        >
          <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Topic
        </button>

        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{topic.title}</h1>
            <p className="text-gray-600">Question {currentQuestionIndex + 1} of {questions.length}</p>
          </div>

          <div className="bg-gray-50 rounded-xl p-6 mb-6">
            <p className="text-xl font-semibold text-gray-900 mb-4">{currentQuestion.question}</p>
          </div>

          {!evaluation && (
            <button
              onClick={startListening}
              disabled={isListening}
              className="w-full px-6 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isListening ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Listening...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                  </svg>
                  Start Answer
                </>
              )}
            </button>
          )}

          {userAnswer && (
            <div className="mt-4 p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-600 mb-1">Your Answer:</p>
              <p className="text-gray-900">{userAnswer}</p>
            </div>
          )}

          {evaluation && (
            <div className="mt-6 space-y-4">
              <div className={`p-4 rounded-xl ${evaluation.correct ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <div className="flex items-center gap-2 mb-2">
                  {evaluation.correct ? (
                    <span className="text-green-600 text-xl">✅</span>
                  ) : (
                    <span className="text-red-600 text-xl">❌</span>
                  )}
                  <p className="font-semibold text-gray-900">
                    {evaluation.correct ? 'Correct' : evaluation.correct === false ? 'Incorrect' : 'Partially Correct'}
                  </p>
                </div>
                <p className="text-gray-700">{evaluation.feedback}</p>
              </div>

              <button
                onClick={handleNextQuestion}
                className="w-full px-6 py-4 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
              >
                {currentQuestionIndex < questions.length - 1 ? (
                  <>
                    Next Question
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </>
                ) : (
                  <>
                    View Results
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
