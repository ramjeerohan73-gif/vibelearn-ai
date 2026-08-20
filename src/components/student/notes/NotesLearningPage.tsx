import { useState, useEffect } from 'react'
import { getNeuralTTSService, type NeuralTTSConfig } from '../../../services/neuralTTSService'
import { getUrduTranslationService } from '../../../services/urduTranslationService'
import { AITeacherAvatar } from './AITeacherAvatar'
import { getTopicImage } from '../../../utils/topicImageMapper'

type Language = 'english' | 'urdu'
type Subject = 'Chemistry' | 'Physics' | 'Biology'
type View = 'subjects' | 'topics' | 'topic-detail'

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
  visualization: {
    icon: string
    color_scheme: {
      primary: string
      secondary: string
      accent: string
      text: string
    }
  }
}

interface SubjectData {
  total: number
  topics: Topic[]
}

interface NotesData {
  total_topics: number
  subjects: {
    Chemistry: SubjectData
    Physics: SubjectData
    Biology: SubjectData
  }
}

const subjectColors = {
  Chemistry: {
    primary: '#8B5CF6',
    secondary: '#EC4899',
    accent: '#3B82F6',
    gradient: 'from-purple-500 via-pink-500 to-blue-500'
  },
  Physics: {
    primary: '#3B82F6',
    secondary: '#06B6D4',
    accent: '#10B981',
    gradient: 'from-blue-500 via-cyan-500 to-green-500'
  },
  Biology: {
    primary: '#10B981',
    secondary: '#22C55E',
    accent: '#84CC16',
    gradient: 'from-green-500 via-emerald-500 to-lime-500'
  }
}

const subjectIcons = {
  Chemistry: '⚗️',
  Physics: '⚛️',
  Biology: '🧬'
}

export function NotesLearningPage() {
  const [language, setLanguage] = useState<Language>('english')
  const [view, setView] = useState<View>('subjects')
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null)
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [translatedTopic, setTranslatedTopic] = useState<Topic | null>(null)
  const [notesData, setNotesData] = useState<NotesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [translating, setTranslating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Voice state
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentSection, setCurrentSection] = useState<string | null>(null)
  const [showVoiceControls, setShowVoiceControls] = useState(false)
  const [showStartTest, setShowStartTest] = useState(false)
  const [currentWordIndex, setCurrentWordIndex] = useState<number | null>(null)
  const [spokenText, setSpokenText] = useState('')

  const neuralTTSService = getNeuralTTSService()
  const urduTranslationService = getUrduTranslationService()

  useEffect(() => {
    loadNotesData()
    // Load saved language preference
    const savedLanguage = localStorage.getItem('vibelearn_notes_language') as Language
    if (savedLanguage && (savedLanguage === 'english' || savedLanguage === 'urdu')) {
      setLanguage(savedLanguage)
    }
  }, [])

  const loadNotesData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/data/visualization/all subject data and UI.json')
      if (!response.ok) {
        throw new Error(`Failed to load data: ${response.status}`)
      }
      const data = await response.json() as NotesData
      setNotesData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notes data')
    } finally {
      setLoading(false)
    }
  }

  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject(subject)
    setView('topics')
  }

  const handleTopicSelect = async (topic: Topic) => {
    setSelectedTopic(topic)
    setView('topic-detail')
    
    // Translate content if Urdu is selected
    if (language === 'urdu') {
      setTranslating(true)
      try {
        const translated = await urduTranslationService.translateTopic(topic)
        setTranslatedTopic(translated)
        // Start voice with translated content after translation completes
        setTimeout(() => startVoiceExplanation(translated), 500)
      } catch (error) {
        console.error('Translation error:', error)
        setTranslatedTopic(topic) // Fallback to original if translation fails
        setTimeout(() => startVoiceExplanation(topic), 500)
      } finally {
        setTranslating(false)
      }
    } else {
      setTranslatedTopic(null) // Use original for English
      // Start voice immediately for English
      setTimeout(() => startVoiceExplanation(topic), 500)
    }
  }

  const startVoiceExplanation = (topic: Topic) => {
    // Transform content into teacher-style narration
    const teacherNarration = neuralTTSService.transformToTeacherNarration(topic, language)
    setSpokenText(teacherNarration)

    // Select best female voice for the language
    const selectedVoice = neuralTTSService.selectBestFemaleVoice(
      language === 'english' ? 'en-US' : 'ur-PK'
    )

    const voiceConfig: NeuralTTSConfig = {
      voice: selectedVoice,
      rate: 0.65, // Very slow teaching speed for natural teacher-like delivery (0.65-0.75 range)
      pitch: 1.0, // Natural female teacher tone without artificial elevation
      volume: 1, // Full volume for clarity
      language: language === 'english' ? 'en-US' : 'ur-PK',
      gender: 'female',
      provider: 'browser' // Can be changed to 'google', 'amazon', 'azure', 'elevenlabs'
    }

    neuralTTSService.speak(
      teacherNarration,
      voiceConfig,
      () => {
        setIsSpeaking(true)
        setShowVoiceControls(false)
        setCurrentWordIndex(null)
      },
      () => {
        setIsSpeaking(false)
        setIsPaused(false)
        setCurrentSection(null)
        setCurrentWordIndex(null)
        setShowVoiceControls(true)
        setShowStartTest(true)
      },
      (error) => {
        // Speech error - keep for debugging production issues
      },
      (charIndex: number, charLength: number) => {
        // Word-by-word highlighting
        setCurrentWordIndex(charIndex)
      }
    )
  }

  const simulateTextHighlighting = () => {
    const sections = ['title', 'definition', 'key_points', 'extra_knowledge']
    let index = 0

    const highlightNext = () => {
      if (index < sections.length && isSpeaking) {
        setCurrentSection(sections[index])
        index++
        // Teacher-like pacing for highlighting
        setTimeout(highlightNext, 4000) // Highlight each section for 4 seconds
      }
    }

    highlightNext()
  }

  const handleStartAgain = () => {
    if (selectedTopic) {
      setShowVoiceControls(false)
      const topicToUse = language === 'urdu' ? translatedTopic || selectedTopic : selectedTopic
      startVoiceExplanation(topicToUse)
    }
  }

  const handlePause = () => {
    neuralTTSService.pause()
    setIsPaused(true)
  }

  const handleResume = () => {
    neuralTTSService.resume()
    setIsPaused(false)
  }

  const handleStop = () => {
    neuralTTSService.cancel()
    setIsSpeaking(false)
    setIsPaused(false)
    setCurrentSection(null)
    setShowVoiceControls(false)
    // Do NOT reset showStartTest on manual stop - only reset on topic change
  }

  const handleStartTest = () => {
    if (selectedTopic) {
      // Store topic data for self-assessment page
      sessionStorage.setItem('currentAssessmentTopic', JSON.stringify(selectedTopic))
      // Navigate to self-assessment page
      window.history.pushState({}, '', '/topic-self-assessment')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  const handleBackToSubjects = () => {
    setSelectedSubject(null)
    setView('subjects')
  }

  const handleBackToTopics = () => {
    setSelectedTopic(null)
    setView('topics')
    handleStop()
    setShowStartTest(false)
  }

  if (loading) {
    return (
      <div className="aurora-bg min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your learning content...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="aurora-bg min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center text-red-600">
          <p className="text-xl font-semibold mb-2">Error loading content</p>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="aurora-bg min-h-screen bg-gray-50">
      {/* Language Selector - Premium Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => {
              window.history.pushState({}, '', '/')
              window.dispatchEvent(new PopStateEvent('popstate'))
            }}
            className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-purple-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            📚 Notes Learning
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Language:</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="px-4 py-2 rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 shadow-sm"
            >
              <option value="english">English</option>
              <option value="urdu">اردو</option>
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {view === 'subjects' && (
          <div className="space-y-8">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-800 mb-4">Choose Your Subject</h2>
              <p className="text-gray-600 text-lg">Select a subject to start your learning journey</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {(Object.keys(subjectColors) as Subject[]).map((subject) => (
                <SubjectCard
                  key={subject}
                  subject={subject}
                  icon={subjectIcons[subject]}
                  topicCount={notesData?.subjects[subject]?.total || 0}
                  onSelect={() => handleSubjectSelect(subject)}
                />
              ))}
            </div>
          </div>
        )}

        {view === 'topics' && selectedSubject && notesData && (
          <TopicsView
            subject={selectedSubject}
            topics={notesData.subjects[selectedSubject].topics}
            onTopicSelect={handleTopicSelect}
            onBack={handleBackToSubjects}
          />
        )}

        {view === 'topic-detail' && selectedTopic && (
          <>
            {translating && (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">ترجمہ جاری ہے...</p>
                  <p className="text-gray-500 text-sm">Translating content to Urdu...</p>
                </div>
              </div>
            )}
            {!translating && (
              <div className="space-y-6">
                <AITeacherAvatar isSpeaking={isSpeaking} language={language} />
                <TopicDetailView
                  topic={language === 'urdu' ? (translatedTopic || selectedTopic) : selectedTopic}
                  currentSection={currentSection}
                  isSpeaking={isSpeaking}
                  isPaused={isPaused}
                  showVoiceControls={showVoiceControls}
                  showStartTest={showStartTest}
                  currentWordIndex={currentWordIndex}
                  spokenText={spokenText}
                  onStartAgain={handleStartAgain}
                  onPause={handlePause}
                  onResume={handleResume}
                  onStop={handleStop}
                  onBack={handleBackToTopics}
                  onStartTest={handleStartTest}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function SubjectCard({ subject, icon, topicCount, onSelect }: {
  subject: Subject
  icon: string
  topicCount: number
  onSelect: () => void
}) {
  const colors = subjectColors[subject]
  
  return (
    <button
      onClick={onSelect}
      className="group relative overflow-hidden rounded-2xl p-8 text-left transition-all duration-300 hover:scale-[1.02] hover:shadow-lg bg-white border border-gray-200 shadow-sm"
    >
      <div className="relative z-10">
        <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{subject}</h3>
        <p className="text-gray-600 mb-4">{topicCount} Topics</p>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white shadow-md"
             style={{ background: `linear-gradient(to right, ${colors.primary}, ${colors.secondary})` }}>
          Start Learning
          <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </button>
  )
}

function TopicsView({ subject, topics, onTopicSelect, onBack }: {
  subject: Subject
  topics: Topic[]
  onTopicSelect: (topic: Topic) => void
  onBack: () => void
}) {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredTopics = topics.filter(topic =>
    topic.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors shadow-sm"
      >
        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Subjects
      </button>

      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">{subject}</h2>
        <p className="text-gray-600">{filteredTopics.length} topics available</p>
      </div>

      <div className="max-w-md mx-auto">
        <input
          type="text"
          placeholder="Search topics..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 shadow-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTopics.map((topic) => {
          const topicImage = getTopicImage(topic.title, subject)
          return (
            <button
              key={topic.id}
              onClick={() => onTopicSelect(topic)}
              className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-200 text-left group cursor-pointer"
            >
              <div className="flex items-start gap-4">
                <img
                  src={topicImage.url}
                  alt={topicImage.alt}
                  className="w-14 h-14 rounded-lg object-cover flex-shrink-0 bg-gray-100"
                  loading="lazy"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 group-hover:text-purple-600 transition-colors line-clamp-2 text-base">
                    {topic.title}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">{subject}</p>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function TopicDetailView({ topic, currentSection, isSpeaking, isPaused, showVoiceControls, showStartTest, currentWordIndex, spokenText, onStartAgain, onPause, onResume, onStop, onBack, onStartTest }: {
  topic: Topic
  currentSection: string | null
  isSpeaking: boolean
  isPaused: boolean
  showVoiceControls: boolean
  showStartTest: boolean
  currentWordIndex: number | null
  spokenText: string
  onStartAgain: () => void
  onPause: () => void
  onResume: () => void
  onStop: () => void
  onBack: () => void
  onStartTest: () => void
}) {
  const colors = subjectColors[topic.subject as Subject]
  const topicImage = getTopicImage(topic.title, topic.subject as Subject)

  // Render text with word-by-word highlighting (karaoke style) for existing content
  const renderHighlightedText = (text: string, currentSpokenWord: string | null) => {
    if (!currentSpokenWord || !text) {
      return text
    }

    const words = text.split(/\s+/)
    const spokenWordLower = currentSpokenWord.toLowerCase().replace(/[.,!?;:]/g, '')

    return words.map((word, index) => {
      const wordLower = word.toLowerCase().replace(/[.,!?;:]/g, '')
      if (wordLower === spokenWordLower || wordLower.includes(spokenWordLower) || spokenWordLower.includes(wordLower)) {
        return <span key={index} className="bg-yellow-200 px-1 rounded underline decoration-yellow-400">{word}</span>
      }
      return <span key={index}>{word} </span>
    })
  }

  // Extract current word from spoken text based on character index
  const getCurrentWord = (text: string, charIndex: number | null) => {
    if (charIndex === null || !text) return null
    
    const words = text.split(/\s+/)
    let charCount = 0
    
    for (let i = 0; i < words.length; i++) {
      const wordLength = words[i].length + 1 // +1 for space
      if (charCount <= charIndex && charCount + wordLength > charIndex) {
        return words[i]
      }
      charCount += wordLength
    }
    
    return null
  }

  const currentSpokenWord = getCurrentWord(spokenText, currentWordIndex)

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors shadow-sm"
      >
        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Topics
      </button>

      {/* Voice Controls */}
      {isSpeaking && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
          {!showVoiceControls && (
            <>
              <button
                onClick={isPaused ? onResume : onPause}
                className="p-3 rounded-full bg-white shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                title={isPaused ? 'Resume' : 'Pause'}
              >
                {isPaused ? (
                  <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                  </svg>
                )}
              </button>
              <button
                onClick={onStop}
                className="p-3 rounded-full bg-white shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                title="Stop"
              >
                <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 6h12v12H6z" />
                </svg>
              </button>
            </>
          )}
          
          {showVoiceControls && (
            <button
              onClick={onStartAgain}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
              Listen Again
            </button>
          )}
        </div>
      )}

      {/* Test Yourself Button */}
      {showStartTest && (
        <div className="fixed bottom-6 left-6 z-50">
          <button
            onClick={onStartTest}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 5l7 7-7 7" />
            </svg>
            📝 Test Yourself
          </button>
        </div>
      )}

      {/* Topic Title */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-start gap-4 mb-4">
          <img
            src={topicImage.url}
            alt={topicImage.alt}
            className="w-16 h-16 rounded-xl object-cover flex-shrink-0 bg-gray-100"
          />
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{topic.title}</h1>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-sm font-semibold text-white shadow-sm"
                    style={{ background: colors.primary }}>
                {topic.subject}
              </span>
              {topic.category && (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-600">
                  {topic.category}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Definition */}
      {topic.data.definition && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                  style={{ background: colors.primary }}>
              📖
            </span>
            Definition
          </h2>
          <p className="text-gray-700 leading-relaxed text-base">
            {renderHighlightedText(topic.data.definition, currentSpokenWord)}
          </p>
        </div>
      )}

      {/* Key Points */}
      {topic.data.key_points && topic.data.key_points.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                  style={{ background: colors.secondary }}>
              💡
            </span>
            Important Points
          </h2>
          <ul className="space-y-3">
            {topic.data.key_points.map((point, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0 mt-0.5"
                      style={{ background: colors.accent }}>
                  {index + 1}
                </span>
                <span className="text-gray-700 text-base leading-relaxed">
                  {renderHighlightedText(point, currentSpokenWord)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Equations */}
      {topic.data.equations && topic.data.equations.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                  style={{ background: colors.accent }}>
              🔢
            </span>
            Equations & Formulas
          </h2>
          <div className="space-y-3">
            {topic.data.equations.map((equation, index) => (
              <div key={index} className="p-3 rounded-lg bg-gray-50 border border-gray-200">
                <p className="text-gray-700 font-mono text-sm">{equation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Process Steps */}
      {topic.data.process_steps && topic.data.process_steps.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                  style={{ background: colors.primary }}>
              📋
            </span>
            Process Steps
          </h2>
          <ol className="space-y-3">
            {topic.data.process_steps.map((step, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0 mt-0.5"
                      style={{ background: colors.secondary }}>
                  {index + 1}
                </span>
                <span className="text-gray-700 text-base leading-relaxed">
                  {renderHighlightedText(step, currentSpokenWord)}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Extra Knowledge */}
      {topic.data.extra_knowledge && topic.data.extra_knowledge.trim() !== '' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                  style={{ background: colors.secondary }}>
              🎓
            </span>
            Additional Knowledge
          </h2>
          <p className="text-gray-700 leading-relaxed text-base">
            {renderHighlightedText(topic.data.extra_knowledge, currentSpokenWord)}
          </p>
        </div>
      )}
    </div>
  )
}
