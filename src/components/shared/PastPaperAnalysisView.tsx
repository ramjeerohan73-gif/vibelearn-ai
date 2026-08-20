import { useState } from 'react'
import { analyzePastPapers, type PastPaperPayload } from '../../services/mockAiService.js'
import { GlassButton } from '../ui/GlassButton'
import { GlassSelect } from '../ui/GlassSelect'

const SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Computer Science',
  'Biology',
  'English Lit',
]

const GRADES = ['Class 9', 'Class 10', 'Class 11', 'Class 12']

const BOARDS = [
  'AKUEB - Aga Khan University Examination Board',
  'FBISE - Federal Board',
  'BISE Lahore',
  'BISE Karachi',
  'BISE Rawalpindi',
  'BISE Peshawar',
]

const toOptions = (items: string[]) => items.map((item) => ({ value: item, label: item }))

export function PastPaperAnalysisView({ title = 'Analyze Past Paper' }: { title?: string }) {
  const [subject, setSubject] = useState('Mathematics')
  const [grade, setGrade] = useState('Class 10')
  const [board, setBoard] = useState('AKUEB - Aga Khan University Examination Board')
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<PastPaperPayload | null>(null)

  const runAnalysis = () => {
    setIsLoading(true)
    setResult(null)
    window.setTimeout(() => {
      setResult(analyzePastPapers(subject, grade, board))
      setIsLoading(false)
    }, 700)
  }

  return (
    <section className="p-5 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-500">
          Predictive board intelligence
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-950">{title}</h1>
      </div>

      <div className="glass-panel grid gap-4 p-5 lg:grid-cols-3">
        <GlassSelect label="Subject" value={subject} onChange={setSubject} options={toOptions(SUBJECTS)} />
        <GlassSelect label="Class" value={grade} onChange={setGrade} options={toOptions(GRADES)} />
        <GlassSelect label="Educational Board" value={board} onChange={setBoard} options={toOptions(BOARDS)} />
        <div className="lg:col-span-3">
          <GlassButton type="button" variant="primary" fullWidth onClick={runAnalysis}>
            Start Analyzing
          </GlassButton>
        </div>
      </div>

      {isLoading && (
        <div className="mt-6 grid gap-4">
          {[0, 1, 2].map((item) => (
            <div key={item} className="glass-card h-28 animate-pulse bg-white/60 p-5">
              <div className="h-4 w-2/3 rounded bg-slate-200" />
              <div className="mt-4 h-3 w-1/2 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      )}

      {result && (
        <div className="mt-6 grid gap-4">
          {result.recurringQuestions.map((question) => (
            <article key={question.id} className="glass-card p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{question.title}</h2>
                  <p className="mt-2 text-sm text-slate-600">{question.insight}</p>
                </div>
                <span className="w-fit rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
                  {question.difficulty}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {question.references.map((reference) => (
                  <span key={reference} className="rounded-full bg-slate-950 px-3 py-1 text-xs font-semibold text-white">
                    [{reference}]
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
