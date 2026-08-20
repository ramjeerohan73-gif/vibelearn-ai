import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertCircle, BookOpen, Check, FileText, Wand2 } from '../ui/icons'
import { FeatureShell, GlassPanel } from './FeatureShell'

interface Assignment {
  id: string
  subject: string
  dueDate: string
  question: string
  attachmentType: 'image' | 'pdf'
}

const fallbackAssignment: Assignment = {
  id: 'assignment-104',
  subject: 'Mathematics',
  dueDate: '2026-06-03',
  question:
    'Solve the quadratic expression by factorization and explain each step: x^2 + 7x + 12 = 0',
  attachmentType: 'pdf',
}

const hintBank = [
  'Start by identifying two numbers that multiply to 12 and add to 7.',
  'Write the expression as two brackets before finding possible values of x.',
  'Check each factor separately instead of jumping to the final result.',
]

function getAssignmentFromUrl(): Assignment {
  const params = new URLSearchParams(window.location.search)
  const id = params.get('assignmentId') ?? fallbackAssignment.id
  return { ...fallbackAssignment, id }
}

export function HomeworkSolverPage() {
  const [assignment, setAssignment] = useState<Assignment>(fallbackAssignment)
  const [answer, setAnswer] = useState('')
  const [steps, setSteps] = useState(['Read the question carefully', 'Identify the required formula or method'])
  const [hintIndex, setHintIndex] = useState(0)
  const [chat, setChat] = useState([
    'I can guide your thinking, but I will not give the final answer.',
    'Try simplifying step 1.',
  ])
  const [savedAt, setSavedAt] = useState('Not saved yet')

  useEffect(() => {
    setAssignment(getAssignmentFromUrl())
    const draft = localStorage.getItem('vibelearn_homework_solver_draft')
    if (draft) setAnswer(draft)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      localStorage.setItem('vibelearn_homework_solver_draft', answer)
      setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }, 700)
    return () => window.clearTimeout(timer)
  }, [answer])

  const progress = useMemo(() => Math.min(100, 28 + answer.length / 4 + steps.length * 8), [answer, steps])

  const requestHint = () => {
    const nextHint = hintBank[hintIndex % hintBank.length]
    setHintIndex((value) => value + 1)
    setChat((items) => [nextHint, ...items].slice(0, 5))
  }

  const submitAnswer = () => {
    const submissions = JSON.parse(localStorage.getItem('vibelearn_homework_submissions') ?? '[]') as unknown[]
    submissions.push({
      student_id: 'local-student',
      assignment_id: assignment.id,
      answer,
      timestamp: new Date().toISOString(),
    })
    localStorage.setItem('vibelearn_homework_submissions', JSON.stringify(submissions))
    setChat((items) => ['Submitted. Your teacher can review your final work now.', ...items])
  }

  return (
    <FeatureShell
      eyebrow="Guided homework studio"
      title="Homework Solver"
      subtitle="A futuristic AI study workspace where students solve step-by-step with hints, not direct answers."
    >
      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.35fr_0.9fr]">
        <GlassPanel className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-cyan-200">{assignment.subject}</p>
              <h2 className="mt-1 text-2xl font-black">Question View</h2>
            </div>
            <span className="rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1 text-xs font-bold text-violet-100">
              Due {assignment.dueDate}
            </span>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
            <BookOpen className="mb-4 h-7 w-7 text-cyan-200" />
            <p className="text-lg font-semibold leading-8 text-slate-100">{assignment.question}</p>
          </div>

          <div className="mt-4 rounded-3xl border border-dashed border-cyan-300/25 bg-cyan-300/[0.055] p-5">
            <div className="mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-cyan-200" />
              <span className="text-sm font-black uppercase tracking-widest text-slate-300">PDF/Image Viewer</span>
            </div>
            <div className="grid aspect-[4/3] place-items-center rounded-2xl bg-slate-950/70 text-center text-sm text-slate-400">
              Teacher attachment preview
            </div>
          </div>

          <button
            type="button"
            onClick={requestHint}
            className="mt-5 w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-3 text-sm font-black text-white shadow-[0_0_34px_rgba(34,211,238,0.28)] transition hover:-translate-y-0.5"
          >
            Get Hint
          </button>
        </GlassPanel>

        <GlassPanel className="p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-violet-200">Auto-save draft</p>
              <h2 className="mt-1 text-2xl font-black">Student Work Area</h2>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-300">Saved {savedAt}</span>
          </div>

          <div className="mb-4 h-2 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
            {steps.map((step, index) => (
              <div key={`${step}-${index}`} className="mb-3 flex gap-3 rounded-2xl bg-white/[0.045] p-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-cyan-300/10 text-sm font-black text-cyan-200">
                  {index + 1}
                </span>
                <input
                  value={step}
                  onChange={(event) =>
                    setSteps((items) => items.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))
                  }
                  className="w-full bg-transparent text-sm font-semibold text-slate-100 outline-none"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => setSteps((items) => [...items, 'Add your next thinking step'])}
              className="mb-4 rounded-xl border border-white/10 px-3 py-2 text-xs font-bold text-cyan-100 hover:bg-white/10"
            >
              Add Step
            </button>
            <textarea
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Write your final answer in your own words..."
              className="min-h-[260px] w-full resize-none rounded-2xl border border-white/10 bg-black/30 p-4 text-base leading-8 text-slate-100 outline-none transition focus:border-cyan-300/50"
            />
          </div>

          <button
            type="button"
            onClick={submitAnswer}
            className="mt-5 w-full rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-950 transition hover:-translate-y-0.5"
          >
            Submit Final Answer
          </button>
        </GlassPanel>

        <GlassPanel className="p-5">
          <div className="mb-4 flex items-center gap-3">
            <Wand2 className="h-6 w-6 text-violet-200" />
            <h2 className="text-2xl font-black">AI Tutor Assistant</h2>
          </div>
          <div className="mb-4 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4 text-sm text-amber-100">
            <AlertCircle className="mb-2 h-5 w-5" />
            AI gives guidance only. It must not provide full final answers.
          </div>
          <div className="grid gap-3">
            {chat.map((message, index) => (
              <motion.div
                key={`${message}-${index}`}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-sm leading-6 text-slate-200"
              >
                {message}
              </motion.div>
            ))}
          </div>
          <div className="mt-5 grid gap-3">
            {['Check your formula again', 'Think about this operation', 'Explain one step more clearly'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setChat((messages) => [item, ...messages].slice(0, 5))}
                className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-left text-sm font-semibold text-slate-300 hover:border-cyan-300/35"
              >
                <Check className="mr-2 inline h-4 w-4 text-cyan-200" />
                {item}
              </button>
            ))}
          </div>
        </GlassPanel>
      </div>
    </FeatureShell>
  )
}
