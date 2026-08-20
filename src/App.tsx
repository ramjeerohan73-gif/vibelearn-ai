import { useEffect, useState } from 'react'

import { AnimatePresence, motion } from 'framer-motion'

import { DashboardRouter } from './components/dashboard/DashboardRouter'

import { AiSpeakingPracticePageV2 } from './components/features/AiSpeakingPracticePage.v2'

import { HomeworkSolverPage } from './components/features/HomeworkSolverPage'

import { StudentLockerPage } from './components/features/StudentLockerPage'

import { LightBackground } from './components/layout/LightBackground'

import { WelcomePage, BodyCheckPage, ArenaPage, ReportPage, PreviousReportPage } from './features/ai-public-speaking'

import { InstantNoteGeneratorView } from './components/student/views/InstantNoteGeneratorView'

import { StudentWeaknessDetectorView } from './components/student/views/StudentWeaknessDetectorView'

import { VoiceFlashcardsTrainerView } from './components/student/views/VoiceFlashcardsTrainerView'

import { StudentStudyPlanView } from './components/student/views/StudentStudyPlanView'

import { StudentSettingsView } from './components/student/views/StudentSettingsView'

import { NotesLearningPage } from './components/student/notes/NotesLearningPage'

import { TopicSelfAssessmentPage } from './components/student/notes/TopicSelfAssessmentPage'

import { BrainGamePage } from './pages/BrainGamePage'

import VoiceConversationPage from './pages/VoiceConversationPage'

import { AuthSessionSync } from './components/auth/AuthSessionSync'

import { ProtectedFeatureRoute } from './components/auth/ProtectedFeatureRoute'

import { AvatarExperiencePage } from './modules/avatar/pages/AvatarExperiencePage'

import { AvatarSelectionPage } from './modules/avatar/pages/AvatarSelectionPage'

import { AuthProvider } from './context/AuthContext'

import { OnboardingProvider } from './context/OnboardingContext'

import { UserRoleProvider } from './context/UserRoleContext'

import { ThemeProvider } from './context/ThemeContext'

import { useOnboarding } from './hooks/useOnboarding'

import { LandingScreen } from './components/auth/LandingScreen'

import { EntryScreen } from './components/auth/EntryScreen'

import { StudentAuthScreen } from './components/auth/StudentAuthScreen'

import { TeacherAuthScreen } from './components/auth/TeacherAuthScreen'

import { StudentVerificationScreen } from './components/auth/StudentVerificationScreen'

import { TeacherVerificationScreen } from './components/auth/TeacherVerificationScreen'

import { ParentEmailScreen } from './components/auth/ParentEmailScreen'

import { UsernameSetupScreen } from './components/auth/UsernameSetupScreen'

import { NewHomepage } from './components/new-homepage/NewHomepage'

import type { OnboardingStep } from './types/onboarding'



const stepTransition = {

  initial: { opacity: 0, y: 20 },

  animate: { opacity: 1, y: 0 },

  exit: { opacity: 0, y: -12 },

}



const legalPages = {

  '/about-us': {

    title: 'About Us',

    isAboutUs: true,

  },

  '/feedback': {

    title: 'Give Feedback',

    isFeedback: true,

  },

  '/privacy-policy': {

    title: 'Privacy Policy',

    sections: [

      ['Information We Collect', ['Name', 'Email address', 'Profile information', 'Learning progress and activity data']],

      ['How We Use Information', ['Create and manage accounts', 'Improve learning experiences', 'Provide personalized recommendations', 'Maintain platform security']],

      ['Data Security', 'We take reasonable measures to protect user information from unauthorized access and misuse.'],

      ['Third-Party Services', 'Our platform may use trusted services such as Firebase for authentication, database management, and hosting.'],

      ['Changes to This Policy', 'We may update this Privacy Policy from time to time.'],

    ],

  },

  '/terms-and-conditions': {

    title: 'Terms & Conditions',

    sections: [

      ['Acceptance of Terms', 'By using Vibe Learn, you agree to follow these Terms and Conditions.'],

      ['User Accounts', 'Users are responsible for maintaining the security of their accounts and passwords.'],

      ['Acceptable Use', ['Share false information', 'Attempt to hack or disrupt the platform', 'Upload harmful or illegal content']],

      ['Intellectual Property', 'All platform content, branding, logos, and software belong to Vibe Learn unless otherwise stated.'],

      ['Account Suspension', 'We reserve the right to suspend accounts that violate these terms.'],

      ['Limitation of Liability', 'Vibe Learn provides educational tools and content but does not guarantee specific academic results.'],

    ],

  },

  '/cookie-policy': {

    title: 'Cookie Policy',

    sections: [

      ['What Are Cookies?', 'Cookies are small files stored on your device that help improve website functionality and user experience.'],

      ['How We Use Cookies', ['Keep users signed in', 'Remember preferences', 'Improve platform performance', 'Analyze website usage']],

      ['Managing Cookies', 'Users can control or disable cookies through their browser settings.'],

      ['Updates', 'This Cookie Policy may be updated periodically.'],

    ],

  },

} as const





function LegalPage({ page }: { page: (typeof legalPages)[keyof typeof legalPages] }) {

  const [feedbackType, setFeedbackType] = useState('')

  const [subject, setSubject] = useState('')

  const [message, setMessage] = useState('')

  const [rating, setRating] = useState(0)

  const [isSubmitting, setIsSubmitting] = useState(false)

  const [submitted, setSubmitted] = useState(false)

  const [error, setError] = useState('')



  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault()

    setError('')



    // Validation

    if (!feedbackType) {

      setError('Please select a feedback type')

      return

    }

    if (!subject.trim()) {

      setError('Please enter a subject')

      return

    }

    if (!message.trim()) {

      setError('Please enter your feedback message')

      return

    }



    setIsSubmitting(true)



    try {

      const response = await fetch('http://localhost:3001/api/feedback', {

        method: 'POST',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({

          feedbackType,

          subject,

          message,

          rating,

        }),

      })



      if (response.ok) {

        setSubmitted(true)

        setFeedbackType('')

        setSubject('')

        setMessage('')

        setRating(0)

      } else {

        setError('Failed to submit feedback. Please try again.')

      }

    } catch (err) {

      setError('Network error. Please try again.')

    } finally {

      setIsSubmitting(false)

    }

  }



  if ('isAboutUs' in page) {

    return (

      <main className="aurora-bg relative min-h-screen overflow-hidden" style={{ backgroundColor: 'var(--theme-background)' }}>

        <div className="relative z-10">

          {/* Hero Section */}

          <motion.div

            initial={{ opacity: 0, y: 20 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.6 }}

            className="glass-panel mx-auto max-w-6xl px-5 py-20 mt-10"

          >

            <a href="/" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 mb-6 inline-block">

              ← Back to Home

            </a>

            <h1 className="text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">About VibeLearn AI</h1>

            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl">

              VibeLearn AI is an innovative educational platform that leverages cutting-edge artificial intelligence to transform the way students learn. Our mission is to make personalized, high-quality education accessible to everyone, everywhere.

            </p>

          </motion.div>



          {/* Mission Section */}

          <motion.div

            initial={{ opacity: 0, y: 20 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.6, delay: 0.2 }}

            className="glass-panel mx-auto max-w-6xl px-5 py-16 mt-8"

          >

            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">Our Mission</h2>

            <p className="text-lg text-gray-600 dark:text-gray-400">

              At VibeLearn AI, we believe that every student deserves access to world-class education. Our mission is to democratize learning by providing intelligent, adaptive, and engaging educational tools that help students achieve their academic goals. We combine the latest advancements in artificial intelligence with proven pedagogical methods to create a learning experience that is both effective and enjoyable.

            </p>

          </motion.div>



          {/* What We Offer Section */}

          <motion.div

            initial={{ opacity: 0, y: 20 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.6, delay: 0.4 }}

            className="glass-panel mx-auto max-w-6xl px-5 py-16 mt-8"

          >

            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">What We Offer</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {[

                { icon: '🎤', title: 'AI Speaking Practice', desc: 'Practice speaking with AI tutor' },

                { icon: '🏆', title: 'AI Speech Arena', desc: 'Compete in speech challenges' },

                { icon: '🤖', title: 'AI Study Assistant', desc: 'Personalized AI-powered learning' },

                { icon: '📚', title: 'Personalized Learning', desc: 'Tailored learning experiences' },

              ].map((feature, index) => (

                <motion.div

                  key={index}

                  initial={{ opacity: 0, y: 20 }}

                  animate={{ opacity: 1, y: 0 }}

                  transition={{ duration: 0.4, delay: 0.5 + (index * 0.1) }}

                  className="p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-purple-50 dark:hover:bg-purple-900/30 transition-colors"

                >

                  <div className="text-4xl mb-4">{feature.icon}</div>

                  <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">{feature.title}</h3>

                  <p className="text-gray-600 dark:text-gray-400">{feature.desc}</p>

                </motion.div>

              ))}

            </div>

          </motion.div>



          {/* Why VibeLearn AI Section */}

          <motion.div

            initial={{ opacity: 0, y: 20 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.6, delay: 0.6 }}

            className="glass-panel mx-auto max-w-6xl px-5 py-16 mt-8"

          >

            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">Why VibeLearn AI</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {[

                { icon: '✨', title: 'AI-Powered', desc: 'Advanced AI technology for personalized learning' },

                { icon: '🎯', title: 'Targeted Improvement', desc: 'Focus on areas that need the most attention' },

                { icon: '📊', title: 'Progress Tracking', desc: 'Monitor your learning journey in real-time' },

                { icon: '🌟', title: 'Engaging Experience', desc: 'Interactive and fun learning environment' },

              ].map((benefit, index) => (

                <motion.div

                  key={index}

                  initial={{ opacity: 0, x: -20 }}

                  animate={{ opacity: 1, x: 0 }}

                  transition={{ duration: 0.4, delay: 0.7 + (index * 0.1) }}

                  className="flex items-start gap-4"

                >

                  <div className="text-3xl">{benefit.icon}</div>

                  <div>

                    <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">{benefit.title}</h3>

                    <p className="text-gray-600 dark:text-gray-400">{benefit.desc}</p>

                  </div>

                </motion.div>

              ))}

            </div>

          </motion.div>



          {/* Vision Section */}

          <motion.div

            initial={{ opacity: 0, y: 20 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.6, delay: 0.8 }}

            className="glass-panel mx-auto max-w-6xl px-5 py-16 mt-8"

          >

            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">Our Vision</h2>

            <p className="text-lg text-gray-600 dark:text-gray-400">

              To create a platform where anyone can learn, grow, and succeed through accessible education, breaking down barriers and making quality learning available to all.

            </p>

          </motion.div>



          {/* Developed By Section */}

          <motion.div

            initial={{ opacity: 0, y: 20 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.6, delay: 1.0 }}

            className="glass-panel mx-auto max-w-6xl px-5 py-16 mt-8 mb-10"

          >

            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">Developed By</h2>

            <div className="flex items-start gap-4">

              <div className="text-4xl">👨‍💻</div>

              <div>

                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">A Student's Vision</h3>

                <p className="text-gray-600 dark:text-gray-400">

                  VibeLearn AI was developed by a student passionate about improving education through artificial intelligence. The platform is designed to address real learning challenges faced by students every day, making education more accessible, engaging, and effective for everyone.

                </p>

              </div>

            </div>

          </motion.div>

        </div>

      </main>

    )

  }



  if ('isFeedback' in page) {

    if (submitted) {

      return (

        <main className="aurora-bg relative min-h-screen overflow-hidden" style={{ backgroundColor: 'var(--theme-background)' }}>

          <div className="relative z-10 mx-auto flex w-full max-w-3xl items-center justify-center px-5 py-20">

            <div className="glass-panel p-8 w-full text-center">

              <div className="text-6xl mb-4">✅</div>

              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">Thank you for your feedback!</h1>

              <p className="text-gray-600 dark:text-gray-400 mb-6">Your feedback has been submitted successfully.</p>

              <a href="/" className="glass-button inline-block px-6 py-3 rounded-xl font-semibold text-gray-900 dark:text-gray-100 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors">

                Back to Home

              </a>

            </div>

          </div>

        </main>

      )

    }



    return (

      <main className="aurora-bg relative min-h-screen overflow-hidden" style={{ backgroundColor: 'var(--theme-background)' }}>

        <div className="relative z-10 mx-auto flex w-full max-w-3xl items-center justify-center px-5 py-20">

          <div className="glass-panel p-8 w-full">

            <a href="/" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 mb-6 inline-block">

              ← Back to Home

            </a>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">💬 Give Feedback</h1>

            <p className="text-gray-600 dark:text-gray-400 mb-8">Your feedback helps us improve the learning experience.</p>



            {error && (

              <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700">

                <p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p>

              </div>

            )}



            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="space-y-2">

                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Feedback Type *</label>

                <select

                  value={feedbackType}

                  onChange={(e) => setFeedbackType(e.target.value)}

                  className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"

                >

                  <option value="">Select feedback type</option>

                  <option value="suggestion">Suggestion</option>

                  <option value="bug_report">Bug Report</option>

                  <option value="feature_request">Feature Request</option>

                  <option value="general">General Feedback</option>

                </select>

              </div>



              <div className="space-y-2">

                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Subject *</label>

                <input

                  type="text"

                  value={subject}

                  onChange={(e) => setSubject(e.target.value)}

                  placeholder="Enter subject"

                  className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"

                />

              </div>



              <div className="space-y-2">

                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Feedback Message *</label>

                <textarea

                  value={message}

                  onChange={(e) => setMessage(e.target.value)}

                  placeholder="Share your feedback with us..."

                  rows={6}

                  className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"

                  style={{ minHeight: '150px' }}

                />

              </div>



              <div className="space-y-2">

                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Rating (Optional)</label>

                <div className="flex gap-2">

                  {[1, 2, 3, 4, 5].map((star) => (

                    <button

                      key={star}

                      type="button"

                      onClick={() => setRating(star)}

                      className={`text-3xl transition-colors ${star <= rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`}

                    >

                      ★

                    </button>

                  ))}

                </div>

              </div>



              <button

                type="submit"

                disabled={isSubmitting}

                className="w-full glass-button px-6 py-3 rounded-xl font-semibold text-gray-900 dark:text-gray-100 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"

              >

                {isSubmitting ? (

                  <>

                    <div className="w-5 h-5 border-2 border-gray-400 border-t-purple-500 rounded-full animate-spin" />

                    Submitting...

                  </>

                ) : (

                  'Submit Feedback'

                )}

              </button>

            </form>

          </div>

        </div>

      </main>

    )

  }



  return (

    <main className="legal-page">

      <article className="legal-card">

        <a href="/" className="legal-back">Vibe Learn</a>

        <h1>{page.title}</h1>

        {page.sections.map(([heading, content]) => (

          <section key={heading}>

            <h2>{heading}</h2>

            {Array.isArray(content) ? (

              <ul>

                {content.map((item) => <li key={item}>{item}</li>)}

              </ul>

            ) : (

              <p>{content}</p>

            )}

          </section>

        ))}

      </article>

    </main>

  )

}



function StepRenderer({ step }: { step: OnboardingStep }) {

  console.log('StepRenderer: Rendering step:', step)

  switch (step) {

    case 'LANDING':

      return <LandingScreen />

    case 'ENTRY':

      return <EntryScreen />

    case 'STUDENT_AUTH':

      return <StudentAuthScreen />

    case 'TEACHER_AUTH':

      return <TeacherAuthScreen />

    case 'STUDENT_VERIFICATION':

      return <StudentVerificationScreen />

    case 'TEACHER_VERIFICATION':

      return <TeacherVerificationScreen />

    case 'PARENT_EMAIL':

      return <ParentEmailScreen />

    case 'USERNAME_CREATION':

      console.log('StepRenderer: Rendering UsernameSetupScreen')

      return <UsernameSetupScreen />

    case 'DASHBOARD':

      return <DashboardRouterWithNewHomepage />

    default:

      console.log('StepRenderer: Unknown step, rendering EntryScreen')

      return <EntryScreen />

  }

}



function DashboardRouterWithNewHomepage() {

  return <DashboardRouter />

}



function AppInner() {

  const { state } = useOnboarding()

  const pathname = window.location.pathname



  console.log('AppInner: Current state:', state)

  console.log('AppInner: Current pathname:', pathname)

  console.log('AppInner: Current step:', state.currentStep)



  // Check legal pages FIRST (About Us, Feedback, etc.) - REGARDLESS of onboarding state

  const legalPage = legalPages[pathname as keyof typeof legalPages]

  if (legalPage) {

    return <LegalPage page={legalPage} />

  }



  // Handle feature routes FIRST, before checking onboarding step

  // This allows students to navigate to features even when on dashboard step

  const featureRoutes = [

    '/weakness-detector',

    '/ai-speaking-practice',

    '/ai-public-speaking',

    '/ai-public-speaking/body-check',

    '/ai-public-speaking/arena',

    '/ai-public-speaking/report',

    '/ai-public-speaking/report/previous',

    '/ai-speech-arena',

    '/daily-plan',

    '/notes-learning',

    '/notebook',

    '/daily-limit',

    '/memory-health',

    '/settings',

  ]



  if (featureRoutes.includes(pathname)) {

    console.log('AppInner: Rendering student feature page:', pathname)

    // Render the appropriate feature page based on pathname

    if (pathname === '/weakness-detector') {

      return (

        <ProtectedFeatureRoute pathname={pathname}>

          <StudentWeaknessDetectorView />

        </ProtectedFeatureRoute>

      )

    }

    if (pathname === '/ai-speaking-practice') {

      return (

        <ProtectedFeatureRoute pathname={pathname}>

          <AiSpeakingPracticePageV2 />

        </ProtectedFeatureRoute>

      )

    }

    if (pathname === '/ai-public-speaking') {

      return (

        <ProtectedFeatureRoute pathname={pathname}>

          <WelcomePage />

        </ProtectedFeatureRoute>

      )

    }

    if (pathname === '/ai-public-speaking/body-check') {

      return (

        <ProtectedFeatureRoute pathname={pathname}>

          <BodyCheckPage />

        </ProtectedFeatureRoute>

      )

    }

    if (pathname === '/ai-public-speaking/arena') {

      return (

        <ProtectedFeatureRoute pathname={pathname}>

          <ArenaPage />

        </ProtectedFeatureRoute>

      )

    }

    if (pathname === '/ai-public-speaking/report') {

      return (

        <ProtectedFeatureRoute pathname={pathname}>

          <ReportPage />

        </ProtectedFeatureRoute>

      )

    }

    if (pathname === '/ai-public-speaking/report/previous') {

      return (

        <ProtectedFeatureRoute pathname={pathname}>

          <PreviousReportPage />

        </ProtectedFeatureRoute>

      )

    }

    if (pathname === '/daily-plan') {

      return (

        <ProtectedFeatureRoute pathname={pathname}>

          <StudentStudyPlanView />

        </ProtectedFeatureRoute>

      )

    }

    if (pathname === '/notes-learning') {

      return (

        <ProtectedFeatureRoute pathname={pathname}>

          <NotesLearningPage />

        </ProtectedFeatureRoute>

      )

    }

    if (pathname === '/topic-self-assessment') {

      return (

        <ProtectedFeatureRoute pathname={pathname}>

          <TopicSelfAssessmentPage />

        </ProtectedFeatureRoute>

      )

    }

    if (pathname === '/settings') {

      return (

        <ProtectedFeatureRoute pathname={pathname}>

          <StudentSettingsView />

        </ProtectedFeatureRoute>

      )

    }

  }



  if (pathname === '/brain-game') {

    console.log('AppInner: Rendering brain-game page')

    return (

      <ProtectedFeatureRoute pathname={pathname}>

        <BrainGamePage />

      </ProtectedFeatureRoute>

    )

  }



  if (pathname === '/avatar' || pathname === '/avatar/select') {

    console.log('AppInner: Rendering avatar selection page')

    return <AvatarSelectionPage />

  }



  if (pathname === '/avatar/experience') {

    console.log('AppInner: Rendering avatar experience page')

    return <AvatarExperiencePage />

  }



  if (pathname === '/homework-solver') {

    console.log('AppInner: Rendering homework-solver page')

    return (

      <ProtectedFeatureRoute pathname={pathname}>

        <HomeworkSolverPage />

      </ProtectedFeatureRoute>

    )

  }



  if (pathname === '/student-locker') {

    console.log('AppInner: Rendering student-locker page')

    return (

      <ProtectedFeatureRoute pathname={pathname}>

        <StudentLockerPage />

      </ProtectedFeatureRoute>

    )

  }



  if (pathname === '/voice-flashcards') {

    console.log('AppInner: Rendering voice-flashcards page')

    return (

      <ProtectedFeatureRoute pathname={pathname}>

        <VoiceFlashcardsTrainerView />

      </ProtectedFeatureRoute>

    )

  }



  if (pathname === '/instant-notes') {

    console.log('AppInner: Rendering instant-notes page')

    return (

      <ProtectedFeatureRoute pathname={pathname}>

        <InstantNoteGeneratorView />

      </ProtectedFeatureRoute>

    )

  }



  if (pathname === '/notebook') {

    console.log('AppInner: Rendering notebook page')

    return (

      <ProtectedFeatureRoute pathname={pathname}>

        <InstantNoteGeneratorView />

      </ProtectedFeatureRoute>

    )

  }



  if (pathname === '/daily-limit') {

    console.log('AppInner: Rendering daily-limit page')

    return (

      <ProtectedFeatureRoute pathname={pathname}>

        <VoiceFlashcardsTrainerView />

      </ProtectedFeatureRoute>

    )

  }



  if (pathname === '/memory-health') {

    console.log('AppInner: Rendering memory-health page')

    return (

      <ProtectedFeatureRoute pathname={pathname}>

        <StudentStudyPlanView />

      </ProtectedFeatureRoute>

    )

  }



  if (pathname === '/ai-tutor') {

    console.log('AppInner: Rendering ai-tutor page')

    return <VoiceConversationPage />

  }



  console.log('AppInner: No route matched, rendering default onboarding flow')

  return (

    <div className="gemini-ambient relative min-h-screen text-slate-900">

      <LightBackground />

      <AnimatePresence mode="wait">

        <motion.div

          key={state.currentStep}

          {...stepTransition}

          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}

        >

          <StepRenderer step={state.currentStep} />

        </motion.div>

      </AnimatePresence>

    </div>

  )

}



export default function App() {

  const [pathname, setPathname] = useState(window.location.pathname)



  useEffect(() => {

    const syncPath = () => {

      setPathname(window.location.pathname)

    }

    window.addEventListener('popstate', syncPath)

    

    // Sync pathname immediately on mount

    setPathname(window.location.pathname)

    

    return () => window.removeEventListener('popstate', syncPath)

  }, [])



  return (

    <ThemeProvider>

      <AuthProvider>

        <OnboardingProvider>

          <UserRoleProvider>

            <AuthSessionSync />

            <AppInner key={pathname} />

          </UserRoleProvider>

        </OnboardingProvider>

      </AuthProvider>

    </ThemeProvider>

  )

}

