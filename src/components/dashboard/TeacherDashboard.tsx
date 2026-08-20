import { useEffect, useMemo, useRef, useState } from 'react'
import { useOnboarding } from '../../hooks/useOnboarding'
import { useSchoolRoleClassroom, type SchoolRoleStudent } from '../../hooks/useSchoolRoleClassroom'
import { useUserRole } from '../../context/UserRoleContext'
import { generateRigorousTest, type TestPayload } from '../../services/mockAiService.js'
import type { StudentActivityLog, StudentChatLog } from '../../types/auth'
import { PastPaperAnalysisView } from '../shared/PastPaperAnalysisView'
import {
  AlertCircle,
  Bell,
  BookOpen,
  ChevronDown,
  ClipboardList,
  FileText,
  GraduationCap,
  Home,
  LayoutGrid,
  Moon,
  Play,
  Settings,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  Upload,
  User,
  X,
  type LucideIcon,
} from '../ui/icons'

type TeacherView = 'dashboard' | 'classes' | 'students' | 'assignments' | 'exams' | 'attendance' | 'analytics' | 'assistant' | 'reports' | 'messages' | 'settings' | 'account' | 'test' | 'past-paper' | 'courses'
type TeacherTheme = 'neo-tech' | 'dream-glow' | 'professional-smart' | 'cyber-titan' | 'aurora-bloom' | 'elite-scholar' | 'nova-ai'
type TeacherMode = 'theme' | 'white' | 'dark'

const TEACHER_AVATARS = [
  'Professor', 'Principal', 'Lab Lead', 'Math Mentor', 'Physics Chair',
  'Chemistry Guide', 'Computer Faculty', 'Literature Coach', 'Academic Dean',
  'Exam Controller', 'Research Lead', 'Counselor',
]

const SCHEDULE = [
  {
    day: 'Monday',
    time: '08:00 AM to 08:40 AM',
    start: '08:00',
    end: '08:40',
    mins: 40,
    subject: 'Mathematics',
    section: '10-A',
    status: 'Ready',
  },
  {
    day: 'Tuesday',
    time: '09:00 AM to 09:45 AM',
    start: '09:00',
    end: '09:45',
    mins: 45,
    subject: 'Physics',
    section: '11-B',
    status: 'Queued',
  },
  {
    day: 'Wednesday',
    time: '10:15 AM to 10:55 AM',
    start: '10:15',
    end: '10:55',
    mins: 40,
    subject: 'Computer Science',
    section: '12-A',
    status: 'Queued',
  },
]

const teacherThemes: { id: TeacherTheme; name: string }[] = [
  { id: 'neo-tech', name: 'Neo Tech' },
  { id: 'dream-glow', name: 'Dream Glow' },
  { id: 'professional-smart', name: 'Professional Smart' },
  { id: 'cyber-titan', name: 'Cyber Titan' },
  { id: 'aurora-bloom', name: 'Aurora Bloom' },
  { id: 'elite-scholar', name: 'Elite Scholar' },
  { id: 'nova-ai', name: 'Nova AI' },
]

const TEACHER_NAV: { id: TeacherView; label: string; icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'classes', label: 'My Classes', icon: BookOpen },
  { id: 'students', label: 'Students', icon: User },
  { id: 'assignments', label: 'Assignments', icon: ClipboardList },
  { id: 'attendance', label: 'Attendance', icon: ClipboardList },
  { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'messages', label: 'Messages', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
]

function getStoredTeacherTheme(): TeacherTheme {
  const stored = localStorage.getItem('vibelearn_teacher_dashboard_theme')
  return teacherThemes.some((item) => item.id === stored) ? (stored as TeacherTheme) : 'nova-ai'
}

function getStoredTeacherMode(): TeacherMode {
  const stored = localStorage.getItem('vibelearn_teacher_dashboard_mode')
  return stored === 'theme' || stored === 'white' || stored === 'dark' ? stored : 'white'
}

function minutes(value: string) {
  const [hours, mins] = value.split(':').map(Number)
  return hours * 60 + mins
}

function createPdfBlob(test: TestPayload) {
  const text = [
    test.title,
    `Context: ${test.context}`,
    '',
    ...test.questions.map((q, index) => `${index + 1}. (${q.marks} marks) ${q.prompt}`),
  ].join('\n')
  const escaped = text.replace(/[\\()]/g, '\\$&').replace(/\r?\n/g, ') Tj T* (')
  const stream = `BT /F1 12 Tf 50 780 Td (${escaped}) Tj ET`
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    `5 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`,
  ]
  const body = objects.join('\n')
  return new Blob([`%PDF-1.4\n${body}\ntrailer << /Root 1 0 R >>\n%%EOF`], {
    type: 'application/pdf',
  })
}

export function TeacherDashboard() {
  const { state, resetApp } = useOnboarding()
  const { canAccessTeacherPortal } = useUserRole()
  const classroom = useSchoolRoleClassroom()
  const teacherName = state.guestProfile?.username || state.email || 'Teacher'
  const [activeView, setActiveView] = useState<TeacherView>('dashboard')
  const [theme, setTheme] = useState<TeacherTheme>(getStoredTeacherTheme)
  const [mode, setMode] = useState<TeacherMode>(getStoredTeacherMode)
  const [themeMenuOpen, setThemeMenuOpen] = useState(false)
  const [modeMenuOpen, setModeMenuOpen] = useState(false)
  const [sidebarExpanded, setSidebarExpanded] = useState(false)

  useEffect(() => {
    localStorage.setItem('vibelearn_teacher_dashboard_theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('vibelearn_teacher_dashboard_mode', mode)
  }, [mode])

  if (!canAccessTeacherPortal) {
    return (
      <div className="grid min-h-screen place-items-center p-6">
        <div className="glass-panel max-w-lg p-8 text-center">
          <GraduationCap className="mx-auto h-10 w-10 text-violet-500" />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-950">Teacher access restricted</h1>
          <p className="mt-3 text-sm text-slate-600">
            Sign in with an authorized school workspace email ending in @akespst.net.
          </p>
          <button type="button" onClick={resetApp} className="mt-6 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white">
            Back to role selection
          </button>
        </div>
      </div>
    )
  }

  return (
    <main className="teacher-homepage" data-dashboard-theme={theme} data-dashboard-mode={mode}>
      <aside
        className={`teacher-sidebar ${sidebarExpanded ? 'is-expanded' : ''}`}
        onMouseEnter={() => setSidebarExpanded(true)}
        onMouseLeave={() => setSidebarExpanded(false)}
      >
        <button
          type="button"
          className="teacher-menu-button"
          aria-label="Open menu"
          onClick={() => setSidebarExpanded((open) => !open)}
        >
          <LayoutGrid />
        </button>
        <div className="teacher-brand">
          <div className="teacher-brand-mark">
            <Sparkles />
          </div>
          <div>
            <strong>EdunovaX</strong>
            <span>Teacher Dashboard</span>
          </div>
        </div>
        <nav className="teacher-nav" aria-label="Teacher tools">
          {TEACHER_NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveView(id)}
              className={activeView === id ? 'active' : ''}
            >
              <Icon />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <section className="teacher-main">
        <header className="teacher-topbar">
          <div className="teacher-brand compact">
            <div className="teacher-brand-mark">
              <Sparkles />
            </div>
            <div>
              <strong>EdunovaX</strong>
              <span>Teacher Dashboard</span>
            </div>
          </div>
          <nav className="teacher-legal-nav" aria-label="Teacher legal pages">
            <a href="/about-us">About Us</a>
            <a href="/privacy-policy">Privacy Policy</a>
            <a href="/terms-and-conditions">Terms & Conditions</a>
            <a href="/cookie-policy">Cookie Policy</a>
          </nav>
          <div className="teacher-top-actions">
            <button type="button" className="teacher-bell" aria-label="Notifications">
              <Bell />
              <span>5</span>
            </button>
            <button type="button" className="teacher-profile-pill" onClick={() => setActiveView('account')}>
              <span className="teacher-avatar">{teacherName.slice(0, 2).toUpperCase()}</span>
              <span>
                <small>Teacher</small>
                <strong>Mr. {teacherName}</strong>
              </span>
              <ChevronDown />
            </button>
          </div>
        </header>

        {activeView === 'dashboard' && (
          <TeacherHomePanel
            teacherName={teacherName}
            studentCount={classroom.studentCount}
            activityCount={classroom.activities.length}
          />
        )}
        {activeView === 'account' && <TeacherAccount email={state.email} />}
        {activeView === 'test' && <TestGenerator />}
        {activeView === 'past-paper' && <PastPaperAnalysisView title="Analyze Past Paper" />}
        {activeView === 'courses' && <CoursesScheduler />}
        {activeView === 'students' && <ClassStudentsPanel classroom={classroom} />}
        {activeView === 'analytics' && (
          <StudentAnalytics
            teacherEmail={state.email}
            students={classroom.students}
            activities={classroom.activities}
            chatLogs={classroom.chatLogs}
          />
        )}
        {['classes', 'assignments', 'exams', 'attendance', 'assistant', 'reports', 'messages', 'settings'].includes(activeView) && (
          <TeacherPlaceholder view={activeView} />
        )}
      </section>

      <div className="teacher-floating-controls">
        <button type="button" onClick={resetApp}>Exit</button>
        <div className="teacher-control-menu">
          <button
            type="button"
            onClick={() => {
              setThemeMenuOpen((open) => !open)
              setModeMenuOpen(false)
            }}
          >
            <Sparkles /> Theme
          </button>
          {themeMenuOpen && (
            <div className="teacher-popover">
              {teacherThemes.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={theme === item.id && mode === 'theme' ? 'active' : ''}
                  onClick={() => {
                    setTheme(item.id)
                    setMode('theme')
                    setThemeMenuOpen(false)
                  }}
                >
                  {item.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="teacher-control-menu">
          <button
            type="button"
            onClick={() => {
              setModeMenuOpen((open) => !open)
              setThemeMenuOpen(false)
            }}
          >
            {mode === 'dark' ? <Moon /> : <Sun />} Mode
          </button>
          {modeMenuOpen && (
            <div className="teacher-popover mode-popover">
              <button type="button" className={mode === 'white' ? 'active' : ''} onClick={() => { setMode('white'); setModeMenuOpen(false) }}>
                White mode
              </button>
              <button type="button" className={mode === 'dark' ? 'active' : ''} onClick={() => { setMode('dark'); setModeMenuOpen(false) }}>
                Dark mode
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

function TeacherHomePanel({
  teacherName,
  studentCount,
  activityCount,
}: {
  teacherName: string
  studentCount: number
  activityCount: number
}) {
  const stats = [
    { label: 'Total Students', value: String(studentCount), hint: 'Loaded from Firestore classId', icon: User },
    { label: 'Classes', value: '6', hint: 'Active classes', icon: BookOpen },
    { label: 'Activity Logs', value: String(activityCount), hint: 'Real-time class activity', icon: ClipboardList },
    { label: 'Avg. Class Score', value: '78%', hint: '+5.4% this month', icon: TrendingUp },
    { label: 'Students At Risk', value: '4', hint: 'Needs attention', icon: AlertCircle },
  ]
  const submissions = ['Ali Khan', 'Sara Ahmed', 'Zayan Malik', 'Maya Singh']

  return (
    <div className="teacher-dashboard-grid">
      <section className="teacher-hero">
        <div>
          <h1>Teach Smarter With Your <span>AI Teaching Assistant</span></h1>
          <p>Create assignments, track students, analyze performance and save hours.</p>
          <label className="teacher-ask-bar">
            <Sparkles />
            <input aria-label="Ask AI teacher assistant" placeholder="Ask AI Teacher Assistant..." />
            <button type="button" aria-label="Send question"><Play /></button>
          </label>
        </div>
        <div className="teacher-robot-scene" aria-hidden="true">
          <div className="teacher-robot">
            <span className="robot-face" />
            <span className="robot-body">AI</span>
            <span className="robot-pointer" />
          </div>
        </div>
      </section>

      <section className="teacher-overview-card">
        <small>Class Overview</small>
        <div className="teacher-line-chart"><span /><span /><span /><span /><span /></div>
        <strong>78%</strong>
        <p>Overall Performance</p>
      </section>

      <section className="teacher-stat-row">
        {stats.map(({ label, value, hint, icon: Icon }) => (
          <article className="teacher-stat-card" key={label}>
            <span><Icon /></span>
            <div>
              <p>{label}</p>
              <strong>{value}</strong>
              <small>{hint}</small>
            </div>
          </article>
        ))}
      </section>

      <section className="teacher-panel performance">
        <div className="teacher-panel-title">
          <h2>Class Performance Overview</h2>
          <button type="button">This Month <ChevronDown /></button>
        </div>
        <div className="teacher-performance-chart">
          {[72, 86, 64, 82, 88, 84].map((value, index) => <i key={`a-${index}`} style={{ height: `${value}%` }} />)}
          {[48, 44, 66, 54, 39, 58].map((value, index) => <b key={`b-${index}`} style={{ height: `${value}%` }} />)}
          {[34, 28, 42, 36, 24, 32].map((value, index) => <em key={`c-${index}`} style={{ height: `${value}%` }} />)}
        </div>
        <div className="teacher-chart-legend">
          <span>Class 8 - A</span><span>Class 9 - B</span><span>Class 10 - Science</span><span>Class 11 - Maths</span>
        </div>
      </section>

      <section className="teacher-panel insights">
        <div className="teacher-panel-title">
          <h2>AI Insights & Alerts</h2>
          <button type="button">View All</button>
        </div>
        {[
          ['3 students in Class 9 - B', 'showing declining performance.', 'pink'],
          ['5 assignments are pending', 'review.', 'orange'],
          ['Class 10 - Science', 'average score improved by 8% this week.', 'green'],
        ].map(([title, detail, tone]) => (
          <article className={`teacher-alert ${tone}`} key={title}>
            <AlertCircle />
            <div><strong>{title}</strong><p>{detail}</p></div>
            <ChevronDown />
          </article>
        ))}
      </section>

      <section className="teacher-panel schedule">
        <div className="teacher-panel-title">
          <h2>Today's Schedule</h2>
          <button type="button">View All</button>
        </div>
        {['09:00 AM|Class 8 - A|Mathematics', '10:30 AM|Class 9 - B|Science', '12:00 PM|Class 10 - Science|Physics', '02:00 PM|Class 11 - Maths|Algebra'].map((row) => {
          const [time, title, subject] = row.split('|')
          return <article className="teacher-schedule-row" key={row}><span>{time}</span><strong>{title}</strong><small>{subject}</small><ClipboardList /></article>
        })}
      </section>

      <section className="teacher-panel submissions">
        <div className="teacher-panel-title">
          <h2>Recent Submissions</h2>
          <button type="button">View All</button>
        </div>
        {submissions.map((name, index) => (
          <article className="teacher-submission-row" key={name}>
            <span>{name.slice(0, 1)}</span>
            <strong>{name}</strong>
            <p>{['Maths Homework', 'Science Worksheet', 'Physics Numericals', 'Algebra Problems'][index]}</p>
            <small>{index % 2 ? 'Reviewed' : 'Pending Review'}</small>
          </article>
        ))}
      </section>

      <section className="teacher-panel assistant-card">
        <div className="teacher-panel-title">
          <h2>AI Teacher Assistant</h2>
          <Sparkles />
        </div>
        <p>Hello Mr. {teacherName}! How can I help you today?</p>
        <div className="teacher-assistant-actions">
          <button type="button"><ClipboardList /> Generate Assignment</button>
          <button type="button"><FileText /> Create Quiz</button>
          <button type="button"><Star /> Suggest Lesson Plan</button>
          <button type="button"><TrendingUp /> Analyze Performance</button>
        </div>
        <label className="teacher-ask-bar compact">
          <input aria-label="Ask assistant" placeholder="Ask anything..." />
          <button type="button" aria-label="Send"><Play /></button>
        </label>
      </section>
    </div>
  )
}

function TeacherPlaceholder({ view }: { view: TeacherView }) {
  const title = view.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
  return (
    <section className="teacher-placeholder">
      <Sparkles />
      <h1>{title}</h1>
      <p>Teacher tools are ready from the dashboard layout.</p>
    </section>
  )
}

function TeacherAccount({ email }: { email: string }) {
  const [avatar, setAvatar] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const initial = (email?.[0] || 'T').toUpperCase()

  return (
    <section className="p-8">
      <div className="glass-panel p-6">
        <div className="flex gap-5">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="grid h-24 w-24 place-items-center rounded-full bg-[radial-gradient(circle_at_20%_20%,#60a5fa,transparent_35%),radial-gradient(circle_at_80%_10%,#c084fc,transparent_35%),linear-gradient(135deg,#111827,#4c1d95)] text-3xl font-black text-white"
          >
            {avatar || initial}
          </button>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-950">My Account</h1>
            <p className="mt-1 text-sm text-slate-600">{email || 'teacher@akespst.net'}</p>
            <button type="button" onClick={() => setModalOpen(true)} className="mt-3 text-sm font-semibold text-blue-500 hover:underline">
              Select Your Avatar
            </button>
          </div>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-white/80 bg-white/70 p-4">
            <p className="text-xs font-bold uppercase text-slate-500">Subject Specialties</p>
            <p className="mt-2 font-semibold text-slate-800">Mathematics, Physics, Computer Science</p>
          </div>
          <div className="rounded-xl border border-white/80 bg-white/70 p-4">
            <p className="text-xs font-bold uppercase text-slate-500">Department Assigns</p>
            <p className="mt-2 font-semibold text-slate-800">Secondary STEM Faculty, Board Prep Cell</p>
          </div>
        </div>
      </div>
      {modalOpen && (
        <AvatarModal
          title="Select Teacher Avatar"
          avatars={TEACHER_AVATARS}
          onClose={() => setModalOpen(false)}
          onSelect={(value) => {
            setAvatar(value.slice(0, 2).toUpperCase())
            setModalOpen(false)
          }}
        />
      )}
    </section>
  )
}

function TestGenerator() {
  const [context, setContext] = useState('')
  const [test, setTest] = useState<TestPayload | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const downloadPdf = () => {
    if (!test) return
    const url = URL.createObjectURL(createPdfBlob(test))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'vibelearn-test-paper.pdf'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="p-8">
      <h1 className="text-3xl font-extrabold text-slate-950">AI Test Generator</h1>
      <div className="mt-6 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="grid min-h-64 place-items-center rounded-2xl border-2 border-dashed border-blue-300 bg-white/65 p-6 text-center shadow-glass"
        >
          <span>
            <Upload className="mx-auto h-10 w-10 text-blue-500" />
            <span className="mt-3 block font-bold text-slate-800">Drag and drop syllabus file</span>
            <span className="mt-1 block text-sm text-slate-500">Click to simulate upload</span>
          </span>
          <input ref={fileRef} type="file" className="hidden" onChange={(event) => setContext((prev) => `${prev}\nUploaded: ${event.target.files?.[0]?.name ?? 'syllabus file'}`)} />
        </button>
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">Upload the Topic / Full Syllabus Context</span>
          <textarea
            value={context}
            onChange={(event) => setContext(event.target.value)}
            className="h-64 w-full rounded-2xl border border-white/80 bg-white/75 p-4 text-sm shadow-glass outline-none focus:border-blue-400"
            placeholder="Paste topic, SLOs, chapter outcomes, or full syllabus context..."
          />
        </label>
      </div>
      <button type="button" onClick={() => setTest(generateRigorousTest(context))} className="mt-5 rounded-xl bg-slate-950 px-6 py-3 font-bold text-white shadow-glow-blue">
        Generate Exam Questions
      </button>
      {test && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-glass">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-black text-slate-950">{test.title}</h2>
            <button type="button" onClick={downloadPdf} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white">
              Download Test Paper as PDF
            </button>
          </div>
          <p className="mb-5 text-sm text-slate-500">Context: {test.context}</p>
          <ol className="space-y-4">
            {test.questions.map((question, index) => (
              <li key={question.id} className="rounded-xl border border-slate-200 p-4">
                <p className="font-semibold text-slate-900">{index + 1}. {question.prompt}</p>
                <p className="mt-2 text-xs font-bold text-violet-600">{question.marks} marks</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}

function CoursesScheduler() {
  const [enabled, setEnabled] = useState(false)
  const [alertText, setAlertText] = useState('')
  const triggeredRef = useRef('')

  useEffect(() => {
    if (!enabled) return undefined
    const tick = () => {
      const now = new Date()
      const day = now.toLocaleDateString('en-US', { weekday: 'long' })
      const current = now.getHours() * 60 + now.getMinutes()
      const active = SCHEDULE.find((row) => row.day === day && current >= minutes(row.start) && current <= minutes(row.end))
      if (!active) return
      const key = `${active.day}-${active.start}`
      if (triggeredRef.current === key) return
      triggeredRef.current = key
      const message = `Your active period for Class ${active.section} (${active.subject}) has officially commenced!`
      setAlertText(message)
      if ('Notification' in window) {
        Notification.requestPermission().then((permission) => {
          if (permission === 'granted') new Notification('VibeLearn Period Alert', { body: message })
        })
      }
    }
    tick()
    const id = window.setInterval(tick, 30000)
    return () => window.clearInterval(id)
  }, [enabled])

  return (
    <section className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-extrabold text-slate-950">My Courses & Chapters</h1>
        <button
          type="button"
          onClick={() => setEnabled((value) => !value)}
          className={`flex h-10 w-20 items-center rounded-full p-1 transition ${enabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
          aria-label="Toggle schedule sync"
        >
          <span className={`h-8 w-8 rounded-full bg-white shadow transition ${enabled ? 'translate-x-10' : ''}`} />
        </button>
      </div>
      {alertText && (
        <div className="mb-5 rounded-2xl border border-blue-200 bg-blue-50 p-4 font-semibold text-blue-800">
          {alertText}
        </div>
      )}
      <div className="overflow-hidden rounded-2xl border border-white/80 bg-white/75 shadow-glass">
        <div className="grid grid-cols-5 gap-3 bg-slate-950 px-4 py-3 text-xs font-bold uppercase text-white">
          <span>Active Calendar Day</span>
          <span>Period Time Window & Duration (Mins)</span>
          <span>Assigned Subject Name</span>
          <span>Targeted Classroom Section</span>
          <span>Status State</span>
        </div>
        {SCHEDULE.map((row) => (
          <div key={`${row.day}-${row.start}`} className="grid grid-cols-5 gap-3 border-t border-slate-200 px-4 py-4 text-sm">
            <span className="font-semibold">{row.day}</span>
            <span>{row.time} ({row.mins})</span>
            <span>{row.subject}</span>
            <span>{row.section}</span>
            <span>{enabled ? 'Clock sync active' : row.status}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

function ClassStudentsPanel({
  classroom,
}: {
  classroom: ReturnType<typeof useSchoolRoleClassroom>
}) {
  return (
    <section className="p-8">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Class {classroom.classId ?? 'not assigned'}
        </p>
        <h1 className="text-3xl font-extrabold text-slate-950">Students</h1>
      </div>
      {classroom.loading && <p className="text-sm font-semibold text-slate-500">Loading class roster...</p>}
      {classroom.error && <p className="text-sm font-semibold text-red-500">{classroom.error}</p>}
      <div className="grid gap-3">
        {classroom.students.map((student, index) => (
          <article key={student.id} className="glass-card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase text-slate-400">#{index + 1} Student</p>
              <h2 className="text-lg font-bold text-slate-900">{student.email}</h2>
              <p className="text-sm text-slate-600">Class: {student.class} - Section: {student.section}</p>
              <p className="text-sm text-slate-600">Campus: {student.campus}</p>
              <p className="mt-1 text-sm text-slate-500">
                {student.activityCount} activity logs - {student.chatCount} AI chat records
              </p>
            </div>
            <div className="text-right text-xs font-bold text-slate-500">
              <p>Role-based filtering active</p>
              <p>Class + Section + Campus match</p>
            </div>
          </article>
        ))}
      </div>
      {!classroom.loading && classroom.students.length === 0 && (
        <div className="glass-panel p-6 text-sm font-semibold text-slate-600">
          No students found for this teacher. Students must match teacher's class, section, and campus exactly.
        </div>
      )}
    </section>
  )
}

function StudentAnalytics({
  teacherEmail,
  students,
  activities,
  chatLogs,
}: {
  teacherEmail: string
  students: SchoolRoleStudent[]
  activities: StudentActivityLog[]
  chatLogs: StudentChatLog[]
}) {
  const [selectedEmail, setSelectedEmail] = useState('')
  const [note, setNote] = useState('')
  const selectedStudent = useMemo(
    () => students.find((student) => student.email === selectedEmail),
    [selectedEmail, students]
  )

  const sendReport = () => {
    if (!selectedStudent || !note.trim()) return
    const payload = {
      studentEmail: selectedStudent.email,
      note: note.trim(),
      teacher: teacherEmail || 'teacher@akespst.net',
      createdAt: new Date().toISOString(),
    }
    const raw = localStorage.getItem('vibelearn_feedback_reports')
    const rows = raw ? JSON.parse(raw) : []
    localStorage.setItem('vibelearn_feedback_reports', JSON.stringify([payload, ...rows]))
    window.dispatchEvent(new Event('vibelearn-feedback'))
    setSelectedEmail('')
    setNote('')
  }

  return (
    <section className="p-8">
      <h1 className="text-3xl font-extrabold text-slate-950">Student Analytics & Report</h1>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="glass-card p-4">
          <p className="text-xs font-bold uppercase text-slate-400">Class Students</p>
          <strong className="text-2xl text-slate-950">{students.length}</strong>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs font-bold uppercase text-slate-400">Activity Logs</p>
          <strong className="text-2xl text-slate-950">{activities.length}</strong>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs font-bold uppercase text-slate-400">AI Chat History</p>
          <strong className="text-2xl text-slate-950">{chatLogs.length}</strong>
        </div>
      </div>
      <div className="mt-6 grid gap-3">
        {students.map((student, index) => (
          <div key={student.id} className="glass-card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase text-slate-400">#{index + 1} Student</p>
              <h2 className="text-lg font-bold text-slate-900">{student.email}</h2>
              <p className="text-sm text-slate-600">Class: {student.class} - Section: {student.section}</p>
              <p className="mt-1 text-sm text-slate-500">
                {student.activityCount} activity logs - {student.chatCount} chat records
              </p>
            </div>
            <button type="button" onClick={() => setSelectedEmail(student.email)} className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-bold text-white">
              Give Feedback
            </button>
          </div>
        ))}
      </div>
      {selectedStudent && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-950">Feedback for {selectedStudent.email}</h2>
              <button type="button" onClick={() => setSelectedEmail('')} className="rounded-lg p-2 hover:bg-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="h-36 w-full rounded-xl border border-slate-200 bg-white/80 p-3 outline-none focus:border-blue-400"
              placeholder="Write custom evaluation remarks..."
            />
            <p className="mt-3 text-xs text-slate-500">
              Stored for student: {selectedStudent.email}
            </p>
            <button type="button" onClick={sendReport} className="mt-4 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white">
              Send Report
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

function AvatarModal({
  title,
  avatars,
  onSelect,
  onClose,
}: {
  title: string
  avatars: string[]
  onSelect: (value: string) => void
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="glass-panel max-h-[88vh] w-full max-w-3xl overflow-y-auto p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-white">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {avatars.map((item, index) => (
            <button
              key={item}
              type="button"
              onClick={() => onSelect(item)}
              className="rounded-xl border border-white/80 bg-white/75 p-4 text-center shadow-inner transition hover:-translate-y-0.5 hover:shadow-glass"
            >
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-violet-600 via-blue-500 to-cyan-400 text-lg font-black text-white">
                {item.slice(0, 2).toUpperCase()}
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-700">{index < 8 ? 'Academic' : 'Institutional'}</p>
              <p className="text-xs text-slate-500">{item}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
