import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Check, FileText, Mic, Sparkles, Upload, Wand2 } from '../../ui/icons'
import {
  getHomepageThemeAccent,
  getHomepageThemeState,
  type HomepageThemeAccent,
  returnToHomepage,
} from './homepageTheme'

const sampleOutput = {
  summary: 'Ohm Law explains the relationship between voltage, current, and resistance in an electric circuit.',
  keyPoints: [
    'Voltage pushes electric charge through a circuit.',
    'Current is the flow of electric charge.',
    'Resistance reduces current flow.',
  ],
  detailed:
    'The formula V = IR means voltage equals current multiplied by resistance. If resistance increases while voltage stays the same, current decreases. This helps solve simple circuit problems quickly.',
  revision: ['Remember V = IR.', 'Use VIR triangle for rearranging.', 'Units: volts, amperes, ohms.'],
  highlights: ['Formula: V = IR', 'Definition: Resistance opposes current flow.', 'Exam tip: write units with every answer.'],
}

export function InstantNoteGeneratorView() {
  const accent = getHomepageThemeAccent()
  const { theme, mode: dashboardMode } = getHomepageThemeState()
  const [input, setInput] = useState('Ohm Law states that voltage equals current times resistance. It is written as V = IR.')
  const [mode, setMode] = useState<'Study' | 'Exam'>('Study')
  const [simple, setSimple] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [notesReady, setNotesReady] = useState(false)
  const [files, setFiles] = useState<string[]>([])

  const detectedSubject = useMemo(() => {
    const lower = input.toLowerCase()
    if (lower.includes('voltage') || lower.includes('resistance')) return 'Science'
    if (lower.includes('equation') || lower.includes('algebra')) return 'Math'
    if (lower.includes('poem') || lower.includes('grammar')) return 'English'
    return 'General Studies'
  }, [input])

  function generateNotes() {
    setIsGenerating(true)
    window.setTimeout(() => {
      setIsGenerating(false)
      setNotesReady(true)
    }, 750)
  }

  function simulateVoice() {
    setInput((value) => `${value}\nPhotosynthesis is the process where plants use sunlight to make glucose from carbon dioxide and water.`.trim())
  }

  return (
    <div className="student-voice-page min-h-screen space-y-6 p-4 pb-24 sm:p-6" data-dashboard-theme={theme} data-dashboard-mode={dashboardMode}>
      <button
        type="button"
        onClick={returnToHomepage}
        className="flex items-center gap-2 text-sm font-semibold text-[var(--dashboard-muted)] transition hover:text-[var(--dashboard-heading)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <header className={`rounded-2xl border border-white/80 ${accent.shaderGlass} p-5 shadow-glass backdrop-blur-md sm:p-7`}>
        <div className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${accent.gradient} px-3 py-1 text-xs font-black uppercase tracking-wide text-white shadow-md`}>
          <Sparkles className="h-4 w-4 animate-pulse" />
          AI note engine
        </div>
        <h1 className="mt-4 text-3xl font-black text-[var(--dashboard-heading)] sm:text-4xl">Instant Note Generator</h1>
        <p className="mt-2 text-sm text-[var(--dashboard-muted)] sm:text-base">Turn anything into smart study notes instantly</p>
      </header>

      <main className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="space-y-5">
          <div className={`rounded-2xl border border-dashed border-white/90 ${accent.shaderGlass} p-6 text-center shadow-glass backdrop-blur-md`}>
            <Upload className={`mx-auto h-9 w-9 ${accent.text}`} />
            <h2 className="mt-3 text-xl font-black text-slate-950">Upload your study material</h2>
            <p className="mt-1 text-sm text-slate-600">PDF, DOC/DOCX, images with OCR, or text files</p>
            <label className={`mt-4 inline-flex cursor-pointer rounded-xl bg-gradient-to-r ${accent.gradient} px-5 py-3 text-sm font-black text-white shadow-md`}>
              Choose Files
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt"
                className="sr-only"
                onChange={(event) => {
                  const selected = Array.from(event.target.files ?? []).map((file) => file.name)
                  setFiles(selected)
                }}
              />
            </label>
            {files.length > 0 && (
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {files.map((file) => (
                  <span key={file} className={`rounded-full border border-white/80 ${accent.shaderGlass} px-3 py-1 text-xs font-bold text-slate-600`}>
                    {file}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className={`rounded-2xl border border-white/80 ${accent.shaderGlass} p-5 shadow-glass backdrop-blur-md`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-black text-slate-950">Paste lecture content</h2>
              <span className={`rounded-full bg-gradient-to-r ${accent.gradient} px-3 py-1 text-xs font-black text-white`}>
                Detected: {detectedSubject}
              </span>
            </div>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              className={`mt-4 min-h-56 w-full rounded-2xl border border-white/80 ${accent.shaderGlass} p-4 text-sm leading-6 text-slate-800 outline-none focus:ring-2 ${accent.ring}`}
              placeholder="Paste lecture notes, paragraphs, questions, or messy text..."
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={simulateVoice} className={`inline-flex items-center gap-2 rounded-xl border border-white/80 ${accent.shaderGlass} px-4 py-3 text-sm font-black text-slate-700 shadow-sm`}>
                <Mic className="h-4 w-4" />
                Hold & Speak
              </button>
              <button type="button" onClick={() => setSimple((value) => !value)} className={`rounded-xl px-4 py-3 text-sm font-black shadow-sm ${simple ? `bg-gradient-to-r ${accent.gradient} text-white` : `${accent.shaderGlass} text-slate-700 border border-white/80`}`}>
                Simplify {simple ? 'ON' : 'OFF'}
              </button>
              <button type="button" onClick={() => setMode(mode === 'Study' ? 'Exam' : 'Study')} className={`rounded-xl border border-white/80 ${accent.shaderGlass} px-4 py-3 text-sm font-black text-slate-700 shadow-sm`}>
                {mode} Mode
              </button>
            </div>
          </div>
        </section>

        <aside className={`rounded-2xl border border-white/80 ${accent.shaderGlass} p-5 shadow-glass backdrop-blur-md`}>
          <h2 className="text-xl font-black text-slate-950">Output Controls</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            AI removes messy text, detects subject, highlights exam-important lines, and keeps notes student-friendly.
          </p>
          <button
            type="button"
            onClick={generateNotes}
            className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r ${accent.gradient} px-5 py-4 text-base font-black text-white shadow-md transition active:scale-95`}
          >
            <Wand2 className="h-5 w-5" />
            {isGenerating ? 'AI is structuring your notes...' : 'Generate Instant Notes'}
          </button>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {['Copy Notes', 'Download PDF', 'Regenerate', 'Exam Crash'].map((label) => (
              <button key={label} type="button" className={`rounded-xl border border-white/80 ${accent.shaderGlass} px-3 py-3 text-xs font-black text-slate-700 shadow-sm`}>
                {label}
              </button>
            ))}
          </div>
        </aside>
      </main>

      {notesReady && (
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-4 lg:grid-cols-2"
        >
          <NoteBlock title="Summary Notes" icon={FileText} accent={accent} content={[sampleOutput.summary]} />
          <NoteBlock title="Key Points" icon={Check} accent={accent} content={sampleOutput.keyPoints} />
          <NoteBlock title="Detailed Explanation" icon={BookIcon} accent={accent} content={[sampleOutput.detailed]} />
          <NoteBlock title="Exam Revision Mode" icon={Sparkles} accent={accent} content={sampleOutput.revision} />
          <NoteBlock title="Important Highlights" icon={Wand2} accent={accent} content={sampleOutput.highlights} wide />
        </motion.section>
      )}

      <button
        type="button"
        onClick={generateNotes}
        className={`fixed bottom-4 left-4 right-4 z-20 rounded-2xl bg-gradient-to-r ${accent.gradient} px-5 py-4 text-base font-black text-white shadow-md sm:hidden`}
      >
        Generate Notes
      </button>
    </div>
  )
}

function BookIcon(props: React.SVGProps<SVGSVGElement>) {
  return <FileText {...props} />
}

function NoteBlock({
  title,
  icon: Icon,
  accent,
  content,
  wide,
}: {
  title: string
  icon: typeof FileText
  accent: HomepageThemeAccent
  content: string[]
  wide?: boolean
}) {
  return (
    <article className={`rounded-2xl border border-white/80 ${accent.shaderGlass} p-5 shadow-glass backdrop-blur-md ${wide ? 'lg:col-span-2' : ''}`}>
      <div className="flex items-center gap-3">
        <div className={`rounded-2xl bg-gradient-to-r ${accent.gradient} p-3 text-white`}>
          <Icon className="h-5 w-5" />
        </div>
        <h2 className="text-xl font-black text-slate-950">{title}</h2>
      </div>
      <div className="mt-4 space-y-2">
        {content.map((line) => (
          <p key={line} className="rounded-2xl bg-white/55 p-3 text-sm leading-6 text-slate-700">
            {line}
          </p>
        ))}
      </div>
    </article>
  )
}
