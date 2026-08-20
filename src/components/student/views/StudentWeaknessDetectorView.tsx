import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertCircle, ArrowLeft, Check, Sparkles, TrendingUp } from '../../ui/icons'
import {
  getHomepageThemeAccent,
  getHomepageThemeState,
  type HomepageThemeAccent,
  returnToHomepage,
} from './homepageTheme'

const weaknessData = [
  {
    subject: 'Science',
    topic: 'Physics - Ohm Law',
    error: 'Formula meaning confusion',
    score: 48,
    response: 'Slow',
    explanation: 'You identify V = IR, but mix up current and resistance while speaking.',
    tip: 'Say the VIR triangle aloud, then solve one tiny example before moving on.',
  },
  {
    subject: 'Math',
    topic: 'Algebraic expressions',
    error: 'Repeated rearranging mistakes',
    score: 42,
    response: 'Slow',
    explanation: 'Your answers are close, but signs change incorrectly during rearranging.',
    tip: 'Practice one-step inverse operations first.',
  },
  {
    subject: 'English',
    topic: 'Metaphor vs simile',
    error: 'Definition overlap',
    score: 58,
    response: 'Medium',
    explanation: 'You remember comparison, but sometimes include like/as in metaphor answers.',
    tip: 'Use this rule: simile signals, metaphor states.',
  },
]

const strengthData = [
  {
    subject: 'Biology',
    topic: 'Photosynthesis',
    score: 94,
    confidence: 'High',
    praise: 'You gave correct simple definitions five times with fast recall.',
  },
  {
    subject: 'Science',
    topic: 'Density formula',
    score: 88,
    confidence: 'Strong',
    praise: 'You connect mass and volume clearly and answer with steady timing.',
  },
  {
    subject: 'English',
    topic: 'Main idea extraction',
    score: 91,
    confidence: 'High',
    praise: 'Your homework responses show clean summaries without losing meaning.',
  },
]

export function StudentWeaknessDetectorView() {
  const accent = getHomepageThemeAccent()
  const { theme, mode: dashboardMode } = getHomepageThemeState()
  const [subject, setSubject] = useState('All')
  const [period, setPeriod] = useState('Week')
  const [accuracy, setAccuracy] = useState('All')

  const filteredWeakness = useMemo(
    () => weaknessData.filter((item) => subject === 'All' || item.subject === subject),
    [subject]
  )
  const filteredStrengths = useMemo(
    () => strengthData.filter((item) => subject === 'All' || item.subject === subject),
    [subject]
  )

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

      <header className={`rounded-2xl border border-white/80 ${accent.shaderGlass} p-5 shadow-glass backdrop-blur-md sm:p-7`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-black text-[var(--dashboard-heading)] sm:text-4xl">Student Weakness Detector</h1>
            <p className="mt-2 text-sm text-[var(--dashboard-muted)] sm:text-base">AI analysis of your learning performance</p>
          </div>
          <span className={`rounded-full bg-gradient-to-r ${accent.gradient} px-4 py-2 text-xs font-black text-white shadow-md`}>
            Last updated: Today, 2:40 PM
          </span>
        </div>
      </header>

      <section className={`rounded-2xl border border-white/80 ${accent.shaderGlass} p-5 shadow-glass backdrop-blur-md`}>
        <div className="flex items-start gap-3">
          <div className={`rounded-2xl bg-gradient-to-r ${accent.gradient} p-3 text-white`}>
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-950">AI Insight</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              You are strong in Biology definitions and Science recall, but algebraic expressions and Ohm Law meaning need guided practice. Your speed improves when answers are spoken in short steps.
            </p>
          </div>
        </div>
      </section>

      <section className={`sticky top-3 z-10 rounded-2xl border border-white/80 ${accent.shaderGlass} p-3 shadow-glass backdrop-blur-md`}>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Subject', value: subject, setter: setSubject, options: ['All', 'Math', 'Science', 'English', 'Biology'] },
            { label: 'Time', value: period, setter: setPeriod, options: ['Today', 'Week', 'Month'] },
            { label: 'Accuracy', value: accuracy, setter: setAccuracy, options: ['All', 'Below 60%', 'Above 80%'] },
          ].map((filter) => (
            <label key={filter.label} className="text-xs font-black uppercase tracking-wide text-slate-500">
              {filter.label}
              <select
                value={filter.value}
                onChange={(event) => filter.setter(event.target.value)}
                className={`mt-2 w-full rounded-xl border border-white/80 ${accent.shaderGlass} px-3 py-3 text-sm font-bold normal-case text-slate-700 outline-none focus:ring-2 ${accent.ring}`}
              >
                {filter.options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      <main className="grid gap-5 lg:grid-cols-2">
        <AnalysisPanel
          title="Areas to Improve"
          icon={AlertCircle}
          accent={accent}
          tone="weak"
          empty="No weak areas in this filter."
          items={filteredWeakness.map((item) => ({
            key: item.topic,
            title: item.topic,
            stat: item.error,
            body: item.explanation,
            meta: `Accuracy ${item.score}% - ${item.response} response`,
            action: item.tip,
          }))}
          onImprove={() => {
            window.history.pushState({}, '', '/voice-flashcards')
            window.dispatchEvent(new PopStateEvent('popstate'))
          }}
        />
        <AnalysisPanel
          title="Your Strong Areas"
          icon={TrendingUp}
          accent={accent}
          tone="strong"
          empty="No strong areas in this filter."
          items={filteredStrengths.map((item) => ({
            key: item.topic,
            title: item.topic,
            stat: `Performance score ${item.score}%`,
            body: item.praise,
            meta: `Confidence level: ${item.confidence}`,
            action: 'Keep using active recall to lock this in.',
          }))}
        />
      </main>
    </div>
  )
}

function AnalysisPanel({
  title,
  icon: Icon,
  accent,
  tone,
  empty,
  items,
  onImprove,
}: {
  title: string
  icon: typeof AlertCircle
  accent: HomepageThemeAccent
  tone: 'weak' | 'strong'
  empty: string
  items: {
    key: string
    title: string
    stat: string
    body: string
    meta: string
    action: string
  }[]
  onImprove?: () => void
}) {
  return (
    <section className={`rounded-2xl border border-white/80 ${accent.shaderGlass} p-5 shadow-glass backdrop-blur-md`}>
      <div className="flex items-center gap-3">
        <div className={`rounded-2xl bg-gradient-to-r ${accent.gradient} p-3 text-white`}>
          <Icon className="h-5 w-5" />
        </div>
        <h2 className="text-2xl font-black text-slate-950">{title}</h2>
      </div>
      <div className="mt-5 space-y-3">
        {items.length === 0 && <p className="rounded-2xl bg-white/55 p-4 text-sm font-semibold text-slate-600">{empty}</p>}
        {items.map((item, index) => (
          <motion.article
            key={item.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`rounded-2xl border border-white/80 bg-white/55 p-4 shadow-sm ring-1 ${tone === 'weak' ? 'ring-rose-200/70' : 'ring-emerald-200/70'}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-slate-950">{item.title}</h3>
                <p className="mt-1 text-sm font-bold text-slate-700">{item.stat}</p>
              </div>
              {tone === 'strong' && <Check className={`h-5 w-5 ${accent.text}`} />}
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">{item.body}</p>
            <p className="mt-3 text-xs font-black uppercase tracking-wide text-slate-500">{item.meta}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className={`rounded-full border border-white/80 ${accent.shaderGlass} px-3 py-1 text-xs font-bold text-slate-600`}>
                {item.action}
              </span>
              {onImprove && (
                <button
                  type="button"
                  onClick={onImprove}
                  className={`rounded-full bg-gradient-to-r ${accent.gradient} px-3 py-1 text-xs font-black text-white shadow-sm`}
                >
                  Improve Now
                </button>
              )}
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
