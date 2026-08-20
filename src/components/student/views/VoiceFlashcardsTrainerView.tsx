import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from '../../ui/icons'
import {
  getHomepageThemeAccent,
  getHomepageThemeState,
  returnToHomepage,
} from './homepageTheme'

type FlashcardMode = 'formula' | 'definition'
type FeedbackTone = 'correct' | 'partial' | 'wrong'

const FORMULA_CARDS = [
  {
    topic: 'Physics - Ohm Law',
    prompt: 'What is Ohm Law?',
    answer: 'V = IR',
    accepted: ['voltage equals current times resistance', 'v equals i r', 'potential difference equals current times resistance'],
    trick: 'Memory trick: VIR triangle keeps voltage on top and current, resistance below.',
  },
  {
    topic: 'Math - Area',
    prompt: 'What is the area of a circle?',
    answer: 'A = pi r squared',
    accepted: ['area equals pi r squared', 'pi times radius squared'],
    trick: 'Think pizza: the whole round area starts with pi and grows with radius squared.',
  },
  {
    topic: 'Chemistry - Density',
    prompt: 'State the density formula.',
    answer: 'Density = mass / volume',
    accepted: ['density equals mass divided by volume', 'mass over volume'],
    trick: 'Dense things pack more mass into the same volume.',
  },
]

const DEFINITION_CARDS = [
  {
    topic: 'Biology - Photosynthesis',
    prompt: 'Define photosynthesis.',
    answer: 'Plants use light energy to make glucose from carbon dioxide and water.',
    accepted: ['plants make food using sunlight', 'light energy makes glucose', 'carbon dioxide and water make glucose'],
    trick: 'Photo means light, synthesis means making something.',
  },
  {
    topic: 'English - Metaphor',
    prompt: 'What is a metaphor?',
    answer: 'A comparison that says one thing is another without using like or as.',
    accepted: ['comparison without like or as', 'says something is another thing'],
    trick: 'Metaphor makes a direct identity: time is money.',
  },
  {
    topic: 'Computer Science - Algorithm',
    prompt: 'Define an algorithm.',
    answer: 'A step by step method for solving a problem.',
    accepted: ['step by step instructions', 'method to solve a problem'],
    trick: 'Algorithm is the recipe; code is how you cook it.',
  },
]

function normalizeSpeech(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()
}

function evaluateAnswer(userAnswer: string, card: (typeof FORMULA_CARDS)[number]): FeedbackTone {
  const spoken = normalizeSpeech(userAnswer)
  const expected = normalizeSpeech(card.answer)
  const accepted = card.accepted.map(normalizeSpeech)

  if (!spoken) return 'partial'
  if (spoken.includes(expected) || accepted.some((phrase) => spoken.includes(phrase))) {
    return 'correct'
  }

  const expectedWords = new Set(
    [expected, ...accepted].join(' ').split(' ').filter((word) => word.length > 2)
  )
  const spokenWords = spoken.split(' ')
  const matches = spokenWords.filter((word) => expectedWords.has(word)).length
  return matches >= 2 ? 'partial' : 'wrong'
}

export function VoiceFlashcardsTrainerView() {
  const accent = getHomepageThemeAccent()
  const { theme, mode: dashboardMode } = getHomepageThemeState()
  const [mode, setMode] = useState<FlashcardMode>('formula')
  const [cardIndex, setCardIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)
  const [slowMode, setSlowMode] = useState(false)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState<FeedbackTone | null>(null)
  const [completed, setCompleted] = useState(2)
  const [correct, setCorrect] = useState(1)
  const [weakTopics, setWeakTopics] = useState<string[]>(['Algebraic rearranging'])

  const cards = mode === 'formula' ? FORMULA_CARDS : DEFINITION_CARDS
  const card = cards[cardIndex]
  const accuracy = Math.round((correct / Math.max(completed, 1)) * 100)

  const voiceText = useMemo(() => `${card.prompt}. Speak your answer when ready.`, [card.prompt])

  function speakCard() {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(voiceText)
    utterance.rate = slowMode ? 0.72 : 0.95
    utterance.pitch = 1
    window.speechSynthesis.speak(utterance)
  }

  useEffect(() => {
    setCardIndex(0)
    setAnswer('')
    setFeedback(null)
  }, [mode])

  useEffect(() => {
    if (autoPlay) speakCard()
    return () => window.speechSynthesis?.cancel()
  }, [autoPlay, cardIndex, mode, slowMode])

  function submitAnswer(nextAnswer = answer) {
    const result = evaluateAnswer(nextAnswer, card)
    setFeedback(result)
    setCompleted((value) => value + 1)
    if (result === 'correct') {
      setCorrect((value) => value + 1)
    } else {
      setWeakTopics((topics) => Array.from(new Set([card.topic, ...topics])).slice(0, 4))
    }
  }

  function simulateVoiceAnswer() {
    const sample = mode === 'formula' ? 'Voltage equals current times resistance' : 'Plants make food using sunlight'
    setAnswer(sample)
    submitAnswer(sample)
  }

  function nextCard() {
    setCardIndex((index) => (index + 1) % cards.length)
    setAnswer('')
    setFeedback(null)
  }

  const feedbackCopy = {
    correct: {
      icon: Check,
      title: 'Well done, correct!',
      body: `${card.answer}. ${card.trick}`,
    },
    partial: {
      icon: AlertCircle,
      title: 'Almost there. Here is a hint.',
      body: `You are close. Focus on this core idea: ${card.answer}. ${card.trick}`,
    },
    wrong: {
      icon: XCircle,
      title: 'Not quite. Let us simplify it.',
      body: `Correct answer: ${card.answer}. ${card.trick}`,
    },
  }

  const ActiveFeedbackIcon = feedback ? feedbackCopy[feedback].icon : Sparkles

  return (
    <div className="student-voice-page min-h-screen space-y-6 p-4 sm:p-6" data-dashboard-theme={theme} data-dashboard-mode={dashboardMode}>
      <button
        type="button"
        onClick={returnToHomepage}
        className="flex items-center gap-2 text-sm font-semibold text-[var(--dashboard-muted)] transition hover:text-[var(--dashboard-heading)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <header className={`overflow-hidden rounded-2xl border border-white/80 ${accent.shaderGlass} p-5 shadow-glass backdrop-blur-md sm:p-7`}>
        <div className={`inline-flex rounded-full bg-gradient-to-r ${accent.gradient} px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-md`}>
          AI voice active recall
        </div>
        <h1 className="mt-4 text-3xl font-black text-[var(--dashboard-heading)] sm:text-4xl">
          Voice Flashcards Trainer
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--dashboard-muted)] sm:text-base">
          Learn by listening, speaking, and repeating
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2">
        {[
          { id: 'formula' as const, title: 'Formula Mode', body: 'Practice equations, meanings, and memory tricks.', icon: BookOpen },
          { id: 'definition' as const, title: 'Definition Mode', body: 'Repeat clean definitions in your own words.', icon: Sparkles },
        ].map((item) => {
          const Icon = item.icon
          const active = mode === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`rounded-2xl border p-5 text-left shadow-glass backdrop-blur-md transition ${
                active
                  ? `border-white bg-gradient-to-r ${accent.gradient} text-white`
                  : `border-white/80 ${accent.shaderGlass} text-slate-800 hover:ring-2 ${accent.ring}`
              }`}
            >
              <Icon className="h-6 w-6" />
              <h2 className="mt-3 text-xl font-black">{item.title}</h2>
              <p className={`mt-1 text-sm ${active ? 'text-white/85' : 'text-slate-600'}`}>{item.body}</p>
            </button>
          )
        })}
      </section>

      <main className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <motion.section
          key={`${mode}-${cardIndex}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl border border-white/80 ${accent.shaderGlass} p-5 shadow-glass backdrop-blur-md sm:p-7`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={`rounded-full bg-gradient-to-r ${accent.gradient} px-3 py-1 text-xs font-bold text-white`}>
              {card.topic}
            </span>
            <span className="text-sm font-semibold text-slate-500">
              Card {cardIndex + 1} of {cards.length}
            </span>
          </div>

          <div className="mt-6 rounded-2xl border border-white/70 bg-white/55 p-6 text-center shadow-inner sm:p-10">
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">Front side - AI voice</p>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-black leading-tight text-slate-950 sm:text-5xl">
              {card.prompt}
            </h2>
            <p className="mt-5 text-sm text-slate-600">Expected idea: speak the answer in your own words.</p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
            <textarea
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Your spoken answer appears here instantly..."
              className={`min-h-28 rounded-2xl border border-white/80 ${accent.shaderGlass} p-4 text-sm font-medium text-slate-800 outline-none ring-offset-2 transition focus:ring-2 ${accent.ring}`}
            />
            <button
              type="button"
              onClick={simulateVoiceAnswer}
              className={`flex min-h-28 items-center justify-center gap-3 rounded-2xl bg-gradient-to-r ${accent.gradient} px-6 text-base font-black text-white shadow-md transition hover:scale-[1.01] active:scale-95`}
            >
              <Mic className="h-6 w-6" />
              Push to Talk
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={speakCard} className={`inline-flex items-center gap-2 rounded-xl border border-white/80 ${accent.shaderGlass} px-4 py-3 text-sm font-bold text-slate-700 shadow-sm`}>
              <Play className="h-4 w-4" />
              Repeat Voice
            </button>
            <button type="button" onClick={() => setAutoPlay((value) => !value)} className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold shadow-sm ${autoPlay ? `bg-gradient-to-r ${accent.gradient} text-white` : `${accent.shaderGlass} text-slate-700 border border-white/80`}`}>
              Auto Play {autoPlay ? 'ON' : 'OFF'}
            </button>
            <button type="button" onClick={() => setSlowMode((value) => !value)} className={`rounded-xl border border-white/80 ${accent.shaderGlass} px-4 py-3 text-sm font-bold text-slate-700 shadow-sm`}>
              Slow Mode {slowMode ? 'ON' : 'OFF'}
            </button>
            <button type="button" onClick={() => submitAnswer()} className={`rounded-xl bg-gradient-to-r ${accent.gradient} px-4 py-3 text-sm font-bold text-white shadow-md`}>
              Check Answer
            </button>
            <button type="button" onClick={nextCard} className={`inline-flex items-center gap-2 rounded-xl border border-white/80 ${accent.shaderGlass} px-4 py-3 text-sm font-bold text-slate-700 shadow-sm`}>
              <RotateCcw className="h-4 w-4" />
              Next Flashcard
            </button>
          </div>
        </motion.section>

        <aside className="space-y-5">
          <section className={`rounded-2xl border border-white/80 ${accent.shaderGlass} p-5 shadow-glass backdrop-blur-md`}>
            <div className="flex items-start gap-3">
              <div className={`rounded-2xl bg-gradient-to-r ${accent.gradient} p-3 text-white`}>
                <ActiveFeedbackIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-950">
                  {feedback ? feedbackCopy[feedback].title : 'AI feedback waits for your answer'}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {feedback ? feedbackCopy[feedback].body : 'Speak or type an answer and the AI checks meaning, not exact wording.'}
                </p>
              </div>
            </div>
          </section>

          <section className={`rounded-2xl border border-white/80 ${accent.shaderGlass} p-5 shadow-glass backdrop-blur-md`}>
            <h2 className="text-lg font-black text-slate-950">Progress Tracker</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/55 p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Accuracy</p>
                <p className="mt-1 text-3xl font-black text-slate-950">{accuracy}%</p>
              </div>
              <div className="rounded-2xl bg-white/55 p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Completed</p>
                <p className="mt-1 text-3xl font-black text-slate-950">{completed}</p>
              </div>
            </div>
            <h3 className="mt-5 text-sm font-black text-slate-800">Weak topics</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {weakTopics.map((topic) => (
                <span key={topic} className={`rounded-full border border-white/80 ${accent.shaderGlass} px-3 py-1 text-xs font-bold text-slate-600`}>
                  {topic}
                </span>
              ))}
            </div>
          </section>
        </aside>
      </main>
    </div>
  )
}
