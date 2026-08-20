import { motion } from "framer-motion"
import {
  ArrowLeft,
  History,
  CalendarClock,
  Bot,
  Check,
  Home,
} from "lucide-react"
import { AmbientBackground } from "../components/AmbientBackground"
import { GlowButton } from "../components/GlowButton"
import { CircularProgress } from "../components/report/CircularProgress"
import { AnimatedNumber } from "../components/report/AnimatedNumber"

const metrics = [
  { label: "Confidence", value: 84 },
  { label: "Pronunciation", value: 81 },
  { label: "Hand Movement", value: 73 },
  { label: "Eye Contact", value: 79 },
  { label: "Overall Score", value: 82 },
]

const feedback = [
  "Good confidence, though it dipped slightly mid-speech.",
  "Posture was solid but shoulders tensed during transitions.",
  "Eye contact was inconsistent with the left section of the room.",
  "Hand gestures were limited and stayed close to the body.",
  "Pace occasionally rushed during the main content.",
  "Clear conclusion, but the energy faded near the end.",
]

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] as const },
  }),
}

export function PreviousReportPage() {
  const navigate = (path: string) => {
    window.history.pushState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <main className="relative min-h-dvh overflow-hidden px-4 py-10 md:px-8">
      <AmbientBackground density={20} />

      <div className="relative z-10 mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center"
        >
          <GlowButton
            variant="glass"
            onClick={() => navigate("/ai-public-speaking/report")}
            className="px-6 py-3 text-sm"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to Current Report
          </GlowButton>
        </motion.div>

        {/* header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mt-10 text-center"
        >
          <span className="glass mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-muted-foreground">
            <History className="h-3.5 w-3.5 text-primary" />
            Historical Performance
          </span>
          <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">
            <span className="text-gradient">Previous Speech Report</span>
          </h1>

          <div className="mt-5 inline-flex items-center gap-3 rounded-2xl glass px-5 py-3">
            <CalendarClock className="h-5 w-5 text-primary" />
            <div className="text-left">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Speech Date
              </p>
              <p className="text-sm font-semibold">Yesterday · 7:30 PM</p>
            </div>
          </div>
        </motion.div>

        {/* metrics */}
        <motion.div
          variants={fadeUp}
          custom={0}
          initial="hidden"
          animate="show"
          className="glass mt-12 rounded-3xl p-8"
        >
          <h2 className="mb-6 text-xl font-semibold tracking-tight md:text-2xl">
            Performance Overview
          </h2>
          <div className="grid grid-cols-2 justify-items-center gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {metrics.map((m, i) => (
              <CircularProgress
                key={m.label}
                value={m.value}
                label={m.label}
                size={112}
                delay={i * 0.08}
              />
            ))}
          </div>
        </motion.div>

        {/* feedback */}
        <motion.div
          variants={fadeUp}
          custom={1}
          initial="hidden"
          animate="show"
          className="glass-strong relative mt-6 rounded-3xl p-7"
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/30">
              <Bot className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-xl font-semibold tracking-tight">
              Previous AI Feedback
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {feedback.map((f, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                custom={i}
                initial="hidden"
                animate="show"
                className="flex items-start gap-3 rounded-2xl bg-white/[0.03] p-4 text-sm leading-relaxed text-foreground/90"
              >
                <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-3 w-3 text-primary" />
                </span>
                {f}
              </motion.div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-[linear-gradient(135deg,oklch(0.5_0.18_260_/_0.2),oklch(0.5_0.2_300_/_0.12))] p-5 text-center ring-1 ring-primary/25">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Overall Score
            </p>
            <p className="mt-1 text-4xl font-bold text-gradient">
              <AnimatedNumber value={82} suffix="%" />
            </p>
          </div>
        </motion.div>

        <div className="mt-10 flex justify-center">
          <GlowButton onClick={() => navigate("/")} className="px-7 py-4">
            <Home className="h-5 w-5" />
            Back to Home
          </GlowButton>
        </div>
      </div>
    </main>
  )
}
