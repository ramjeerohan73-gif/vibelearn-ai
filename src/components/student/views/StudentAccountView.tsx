import { useEffect, useMemo, useState } from 'react'
import { useOnboarding } from '../../../hooks/useOnboarding'
import { generateTutorFeedback, processTaskStars } from '../../../services/mockAiService.js'
import { Star, X } from '../../ui/icons'

const AVATARS = [
  'Doctor', 'Engineer', 'Pilot', 'Scientist', 'Teacher', 'Captain',
  'Gamer', 'Cyber Ace', 'Arcade Pro', 'Space Hero', 'Strategy Lead', 'Pixel Champ',
]

interface TeacherFeedback {
  studentEmail: string
  note: string
  teacher: string
  createdAt: string
}

interface SpeakingSession {
  language: string
  subject: string
  book_page: string
  scores: {
    pronunciation: number
    confidence: number
    fluency: number
    emotion: string
  }
  timestamp: string
}

function readFeedback(email: string): TeacherFeedback[] {
  try {
    const raw = localStorage.getItem('vibelearn_feedback_reports')
    const rows = raw ? (JSON.parse(raw) as TeacherFeedback[]) : []
    return rows.filter((item) => item.studentEmail === email)
  } catch {
    return []
  }
}

function readSpeakingSessions(): SpeakingSession[] {
  try {
    const raw = localStorage.getItem('vibelearn_speaking_sessions')
    return raw ? (JSON.parse(raw) as SpeakingSession[]) : []
  } catch {
    return []
  }
}

export function StudentAccountView() {
  const { state } = useOnboarding()
  const [avatar, setAvatar] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [tab, setTab] = useState<'activities' | 'feedback'>('activities')
  const [teacherFeedback, setTeacherFeedback] = useState<TeacherFeedback[]>([])
  const [speakingSessions, setSpeakingSessions] = useState<SpeakingSession[]>([])

  const email = state.email || 'rohanramjei8@akespst.net'
  const displayName = state.guestProfile.username || email.split('@')[0] || 'Student'
  const initial = (displayName[0] || 'S').toUpperCase()
  const activityLog: any[] = []
  const stars = useMemo(() => processTaskStars(activityLog), [activityLog])
  const tutorFeedback = useMemo(
    () => generateTutorFeedback(activityLog, 'Math'),
    [activityLog]
  )

  useEffect(() => {
    const syncFeedback = () => setTeacherFeedback(readFeedback(email))
    syncFeedback()
    window.addEventListener('storage', syncFeedback)
    window.addEventListener('vibelearn-feedback', syncFeedback)
    return () => {
      window.removeEventListener('storage', syncFeedback)
      window.removeEventListener('vibelearn-feedback', syncFeedback)
    }
  }, [email])

  useEffect(() => {
    const syncSpeaking = () => setSpeakingSessions(readSpeakingSessions())
    syncSpeaking()
    window.addEventListener('storage', syncSpeaking)
    return () => window.removeEventListener('storage', syncSpeaking)
  }, [])

  return (
    <section className="p-5 sm:p-8">
      <div className="glass-panel p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_25%_20%,#38bdf8,transparent_34%),radial-gradient(circle_at_80%_0%,#a78bfa,transparent_35%),linear-gradient(135deg,#0f172a,#1e3a8a)] text-3xl font-black text-white shadow-glow-blue"
            aria-label="Select your avatar"
          >
            {avatar || initial}
          </button>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-950">My Account</h1>
            <p className="mt-1 text-sm text-slate-600">{email}</p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-3 text-sm font-semibold text-blue-500 hover:underline"
            >
              Select Your Avatar
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3">
          {(['activities', 'feedback'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`rounded-xl px-5 py-4 text-base font-bold capitalize transition ${
                tab === item
                  ? 'bg-slate-950 text-white shadow-glow-blue'
                  : 'bg-white/70 text-slate-700 hover:bg-white'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {tab === 'activities' ? (
          <div className="mt-6 overflow-hidden rounded-xl border border-white/80 bg-white/65">
            <div className="grid grid-cols-4 gap-3 bg-slate-950 px-4 py-3 text-xs font-bold uppercase text-white">
              <span>Task Title</span>
              <span>Completion Status Toggle</span>
              <span>Target Execution Date</span>
              <span>Performance Metrics Log</span>
            </div>
            {activityLog.map((row) => (
              <div key={row.id} className="grid grid-cols-4 gap-3 border-t border-slate-200 px-4 py-3 text-sm">
                <span className="font-semibold text-slate-800">{row.label}</span>
                <span className={row.status === 'completed' ? 'text-emerald-600' : 'text-red-500'}>
                  {row.status}
                </span>
                <span>{row.date} at {row.time}</span>
                <span>{row.quality ?? 'good'}</span>
              </div>
            ))}
            <div className="flex flex-col gap-2 border-t border-slate-200 bg-blue-50/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-bold text-slate-900">{stars.label}</p>
                <p className="text-sm text-slate-600">{stars.recommendation}</p>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star key={value} className={`h-5 w-5 ${value <= stars.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                ))}
              </div>
            </div>
            {speakingSessions.length > 0 && (
              <div className="border-t border-slate-200 bg-white/70 px-4 py-4">
                <p className="text-sm font-black uppercase tracking-wide text-blue-500">
                  AI Speaking Practice History
                </p>
                <div className="mt-3 grid gap-3">
                  {speakingSessions.slice(0, 4).map((session) => (
                    <div
                      key={session.timestamp}
                      className="grid gap-2 rounded-xl border border-blue-100 bg-white/85 p-3 text-sm sm:grid-cols-4"
                    >
                      <span className="font-semibold text-slate-800">{session.subject}</span>
                      <span className="text-slate-600">{session.book_page}</span>
                      <span className="text-slate-600">
                        Pronunciation {session.scores.pronunciation}%
                      </span>
                      <span className="text-slate-500">
                        {new Date(session.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 grid gap-4">
            <article className="glass-card p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-violet-500">AI Tutor Report</p>
              <p className="mt-3 text-slate-700">{tutorFeedback.summary}</p>
            </article>
            {teacherFeedback.map((item) => (
              <article key={`${item.createdAt}-${item.teacher}`} className="glass-card border-blue-200 p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-blue-500">Teacher feedback synced</p>
                <p className="mt-3 text-slate-700">{item.note}</p>
                <p className="mt-2 text-xs text-slate-500">{item.teacher} - {new Date(item.createdAt).toLocaleString()}</p>
              </article>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm">
          <div className="glass-panel max-h-[88vh] w-full max-w-3xl overflow-y-auto p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Select Your Avatar</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-2 hover:bg-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {AVATARS.map((item, index) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setAvatar(item.slice(0, 2).toUpperCase())
                    setModalOpen(false)
                  }}
                  className="rounded-xl border border-white/80 bg-white/75 p-4 text-center shadow-inner transition hover:-translate-y-0.5 hover:shadow-glass"
                >
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-blue-500 via-violet-500 to-cyan-400 text-lg font-black text-white">
                    {item.slice(0, 2).toUpperCase()}
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-700">{index < 6 ? 'Human Professional' : 'Gaming/Esports'}</p>
                  <p className="text-xs text-slate-500">{item}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
