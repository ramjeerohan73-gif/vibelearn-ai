import { motion } from "framer-motion"
import { useEffect, useState } from "react"
import {
  Sparkles,
  ArrowRight,
  RefreshCw,
  Home,
  Bot,
  Clock,
  Hash,
  Gauge,
  Pause,
  MessageSquareWarning,
  Timer,
  Flame,
  TrendingUp,
  Check,
  Trophy,
  Target,
  Star,
  ThumbsUp,
  Hand,
  AlertCircle,
  User,
  Circle,
  type LucideIcon,
} from "lucide-react"
import { AmbientBackground } from "../components/AmbientBackground"
import { GlowButton } from "../components/GlowButton"
import { CircularProgress } from "../components/report/CircularProgress"
import { AnimatedNumber } from "../components/report/AnimatedNumber"
import type { SpeechAnalysisData, SessionReplayEvent } from "../utils/speechAnalysis"

export function ReportPage() {
  const navigate = (path: string) => {
    window.history.pushState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
  
  const [analysis, setAnalysis] = useState<SpeechAnalysisData | null>(null)
  
  useEffect(() => {
    // Load analysis from localStorage
    const storedAnalysis = localStorage.getItem('speechAnalysis')
    if (storedAnalysis) {
      try {
        setAnalysis(JSON.parse(storedAnalysis))
      } catch (error) {
        console.error('Failed to parse speech analysis:', error)
      }
    }
  }, [])
  
  // Use real data if available, otherwise use fallback values
  const metrics = analysis ? [
    { label: "Confidence", value: analysis.confidence },
    { label: "Pronunciation", value: analysis.pronunciation },
    { label: "Hand Movement", value: analysis.handMovement },
    { label: "Body Posture", value: analysis.bodyPosture },
    { label: "Speaking Speed", value: analysis.speakingSpeed },
    { label: "Eye Contact", value: analysis.eyeContact },
    { label: "Facial Expression", value: analysis.facialExpression },
    { label: "Audience Engagement", value: analysis.audienceEngagement },
    { label: "Overall Performance", value: analysis.overallPerformance },
  ] : [
    { label: "Confidence", value: 92 },
    { label: "Pronunciation", value: 88 },
    { label: "Hand Movement", value: 85 },
    { label: "Body Posture", value: 94 },
    { label: "Speaking Speed", value: 90 },
    { label: "Eye Contact", value: 91 },
    { label: "Facial Expression", value: 87 },
    { label: "Audience Engagement", value: 93 },
    { label: "Overall Performance", value: 91 },
  ]

  const feedback = analysis?.feedback || [
    "Excellent confidence throughout the presentation.",
    "Your posture remained stable and professional.",
    "Eye direction appeared focused.",
    "Hand gestures were natural but could be slightly more expressive.",
    "Your speaking pace was comfortable.",
    "Pronunciation was clear for most words.",
    "Try adding more vocal variation during important points.",
    "Maintain small pauses after key sentences.",
    "Overall performance was impressive.",
  ]

  const strengths = analysis?.strengths || []
  const areasForImprovement = analysis?.areasForImprovement || []
  const actionPlan = analysis?.actionPlan || []
  const performanceTimeline = analysis?.performanceTimeline || []

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins} min ${secs} sec`
  }

  const stats: { label: string; value: string; icon: LucideIcon }[] = analysis ? [
    { label: "Speech Duration", value: formatDuration(analysis.duration), icon: Clock },
    { label: "Words Spoken", value: analysis.wordCount.toLocaleString(), icon: Hash },
    { label: "Average Speed", value: `${analysis.wpm} WPM`, icon: Gauge },
    { label: "Pauses", value: analysis.pauses.toString(), icon: Pause },
    { label: "Filler Words", value: analysis.fillerWords.toString(), icon: MessageSquareWarning },
    { label: "Longest Pause", value: `${analysis.longestPause.toFixed(1)} sec`, icon: Timer },
    { label: "Avg Pause", value: `${analysis.averagePause.toFixed(1)} sec`, icon: Timer },
    { label: "Filler Freq", value: `${analysis.fillerFrequency.toFixed(1)}/min`, icon: MessageSquareWarning },
  ] : [
    { label: "Speech Duration", value: "7 min 24 sec", icon: Clock },
    { label: "Words Spoken", value: "1,024", icon: Hash },
    { label: "Average Speed", value: "132 WPM", icon: Gauge },
    { label: "Pauses", value: "18", icon: Pause },
    { label: "Filler Words", value: "9", icon: MessageSquareWarning },
    { label: "Longest Pause", value: "3.1 sec", icon: Timer },
    { label: "Energy Level", value: "High", icon: Flame },
    { label: "Confidence Trend", value: "Increasing", icon: TrendingUp },
  ]

  const suggestions = analysis?.suggestions || [
    "Speak slightly slower during introductions.",
    "Use stronger hand gestures.",
    "Pause after important statements.",
    "Increase vocal variation.",
    "Smile more while concluding.",
    "Maintain eye contact with the audience.",
  ]

  // Raw body language measurements
  const rawMeasurements = analysis?.rawBodyLanguage
  const rawPronunciation = analysis?.rawPronunciation
  const sessionReplayEvents = analysis?.sessionReplayEvents || []
  
  // Format timestamp to MM:SS format
  const formatTimestamp = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }
  
  // Get event icon based on type
  const getEventIcon = (eventType: SessionReplayEvent['eventType']) => {
    switch (eventType) {
      case 'eye_contact': return Target
      case 'speaking_pace': return Gauge
      case 'gesture': return Hand
      case 'filler_word': return AlertCircle
      case 'posture': return User
      case 'confidence': return Trophy
      case 'pause': return Clock
      default: return Circle
    }
  }

  const timeline = analysis?.timeline.map(t => ({
    label: t.type === 'introduction' ? 'Introduction' : 
           t.type === 'conclusion' ? 'Conclusion' : 
           t.type === 'pause' ? 'Pause' : 'Content',
    status: 'Completed'
  })) || [
    { label: "Introduction", status: "Completed" },
    { label: "Main Content", status: "Completed" },
    { label: "Examples", status: "Completed" },
    { label: "Conclusion", status: "Completed" },
  ]

  const badges: { label: string; icon: LucideIcon }[] = analysis ? [
    ...(analysis.confidence > 85 ? [{ label: "Excellent Confidence", icon: Trophy }] : []),
    ...(analysis.eyeContact > 80 ? [{ label: "Great Eye Contact", icon: Target }] : []),
    ...(analysis.handMovement > 75 ? [{ label: "Strong Presentation", icon: ThumbsUp }] : []),
    ...(analysis.overallPerformance > 85 ? [{ label: "Top Performer", icon: Star }] : []),
  ] : [
    { label: "Excellent Confidence", icon: Trophy },
    { label: "Great Eye Contact", icon: Target },
    { label: "Strong Presentation", icon: ThumbsUp },
    { label: "Top Performer", icon: Star },
  ]

  const confidenceScore = analysis?.confidence || 92
  const overallGrade = analysis?.overallGrade || 'A'
  const scoreBreakdown = analysis?.scoreBreakdown || []

  const fadeUp = {
    hidden: { opacity: 0, y: 26 },
    show: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] as const },
    }),
  }

  function SectionTitle({ children }: { children: React.ReactNode }) {
    return (
      <h2 className="mb-5 text-xl font-semibold tracking-tight md:text-2xl text-white">
        {children}
      </h2>
    )
  }

  return (
    <main className="relative min-h-dvh overflow-hidden px-4 py-10 md:px-8 text-white" style={{ color: 'white' }}>
      <style>{`
        main * {
          color: white !important;
        }
      `}</style>
      <AmbientBackground density={24} />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* top button */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center"
        >
          <GlowButton
            variant="glass"
            onClick={() => navigate("/ai-public-speaking/report/previous")}
            className="px-6 py-3 text-sm"
          >
            See Last Speech Progress
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </GlowButton>
        </motion.div>

        {/* header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mt-10 text-center"
        >
          <span className="glass mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-white">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Analysis Complete
          </span>
          <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">
            <span className="text-gradient">AI Speech Report</span>
          </h1>
          <p className="mt-3 text-pretty text-lg text-white">
            Your speech has been analyzed successfully.
          </p>
        </motion.div>

        {/* main dashboard: feedback + metrics */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* AI Feedback */}
          <motion.div
            variants={fadeUp}
            custom={0}
            initial="hidden"
            animate="show"
            className="glass-strong relative flex flex-col rounded-3xl p-7 lg:col-span-2"
          >
            <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-primary/20 shadow-[0_0_50px_-20px_oklch(0.62_0.2_275)]" />
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/30">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-white">AI Coaching</h2>
            </div>

            <div className="max-h-96 space-y-4 overflow-y-auto pr-2">
              {/* Strengths */}
              {strengths.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-semibold text-emerald-400">Strengths</p>
                  <div className="space-y-2">
                    {strengths.map((s, i) => (
                      <motion.div
                        key={i}
                        variants={fadeUp}
                        custom={i}
                        initial="hidden"
                        animate="show"
                        className="flex items-start gap-2 rounded-2xl bg-emerald-500/10 p-3 text-sm leading-relaxed text-white"
                      >
                        <span className="mt-1 flex h-4 w-4 flex-none items-center justify-center rounded-full bg-emerald-500/20">
                          <Check className="h-2.5 w-2.5 text-emerald-400" />
                        </span>
                        {s}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Areas for Improvement */}
              {areasForImprovement.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-semibold text-amber-400">Areas for Improvement</p>
                  <div className="space-y-2">
                    {areasForImprovement.map((area, i) => (
                      <motion.div
                        key={i}
                        variants={fadeUp}
                        custom={i}
                        initial="hidden"
                        animate="show"
                        className="flex items-start gap-2 rounded-2xl bg-amber-500/10 p-3 text-sm leading-relaxed text-white"
                      >
                        <span className="mt-1 flex h-4 w-4 flex-none items-center justify-center rounded-full bg-amber-500/20">
                          <Target className="h-2.5 w-2.5 text-amber-400" />
                        </span>
                        {area}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Plan */}
              {actionPlan.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-semibold text-primary">Action Plan</p>
                  <div className="space-y-2">
                    {actionPlan.map((action, i) => (
                      <motion.div
                        key={i}
                        variants={fadeUp}
                        custom={i}
                        initial="hidden"
                        animate="show"
                        className="flex items-start gap-2 rounded-2xl bg-primary/10 p-3 text-sm leading-relaxed text-white"
                      >
                        <span className="mt-1 flex h-4 w-4 flex-none items-center justify-center rounded-full bg-primary/20">
                          <span className="text-xs font-bold text-primary">{i + 1}</span>
                        </span>
                        {action}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[linear-gradient(135deg,oklch(0.5_0.18_260_/_0.25),oklch(0.5_0.2_300_/_0.15))] p-4 text-center ring-1 ring-primary/25">
                <p className="text-xs uppercase tracking-wide text-white">
                  Confidence Score
                </p>
                <p className="mt-1 text-3xl font-bold text-gradient">
                  <AnimatedNumber value={confidenceScore} suffix="%" />
                </p>
              </div>
              <div className="rounded-2xl bg-[linear-gradient(135deg,oklch(0.5_0.2_300_/_0.25),oklch(0.5_0.18_260_/_0.15))] p-4 text-center ring-1 ring-accent/25">
                <p className="text-xs uppercase tracking-wide text-white">
                  Overall Grade
                </p>
                <p className="mt-1 text-3xl font-bold text-gradient">{overallGrade}</p>
              </div>
            </div>
          </motion.div>

          {/* Metrics grid */}
          <motion.div
            variants={fadeUp}
            custom={1}
            initial="hidden"
            animate="show"
            className="glass rounded-3xl p-7 lg:col-span-3"
          >
            <SectionTitle>Performance Metrics</SectionTitle>
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
              {metrics.map((m, i) => (
                <CircularProgress
                  key={m.label}
                  value={m.value}
                  label={m.label}
                  size={104}
                  delay={i * 0.06}
                />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Speech summary stats */}
        <motion.div
          variants={fadeUp}
          custom={0}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="glass mt-6 rounded-3xl p-7"
        >
          <SectionTitle>Speech Summary</SectionTitle>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                variants={fadeUp}
                custom={i}
                className="group rounded-2xl bg-white/[0.03] p-5 ring-1 ring-white/5 transition-all hover:ring-primary/30"
              >
                <s.icon className="h-5 w-5 text-primary" />
                <p className="mt-3 text-2xl font-bold tracking-tight text-white">{s.value}</p>
                <p className="mt-1 text-sm text-white">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* timeline + badges */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="glass rounded-3xl p-7"
          >
            <SectionTitle>Performance Timeline</SectionTitle>
            <div className="space-y-4">
              {performanceTimeline.length > 0 ? (
                performanceTimeline.map((phase, i) => (
                  <motion.div
                    key={phase.phase}
                    variants={fadeUp}
                    custom={i}
                    className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/5"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <p className="font-semibold text-white">{phase.phase}</p>
                      <div className="flex gap-2 text-xs">
                        <span className="rounded-full bg-primary/20 px-2 py-1 text-primary">
                          C: {Math.round(phase.confidence)}%
                        </span>
                        <span className="rounded-full bg-emerald-500/20 px-2 py-1 text-emerald-400">
                          E: {Math.round(phase.eyeContact)}%
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-white">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${phase.handMovement}%` }}
                          />
                        </div>
                        <span className="w-12 text-right">Hands</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${phase.posture}%` }}
                          />
                        </div>
                        <span className="w-12 text-right">Posture</span>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="relative pl-6">
                  <div className="absolute left-[7px] top-2 bottom-2 w-px bg-gradient-to-b from-primary via-accent to-transparent" />
                  {timeline.map((t, i) => (
                    <motion.div
                      key={t.label}
                      variants={fadeUp}
                      custom={i}
                      className="relative mb-6 last:mb-0"
                    >
                      <span className="absolute -left-6 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary shadow-[0_0_10px_oklch(0.62_0.2_275)]">
                        <Check className="h-2.5 w-2.5 text-primary-foreground" />
                      </span>
                      <p className="font-medium text-white">{t.label}</p>
                      <p className="text-sm text-emerald-400">{t.status}</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="glass rounded-3xl p-7"
          >
            <SectionTitle>Session Replay Timeline</SectionTitle>
            {sessionReplayEvents.length > 0 ? (
              <div className="relative pl-6 max-h-96 overflow-y-auto custom-scrollbar">
                <div className="absolute left-[7px] top-2 bottom-2 w-px bg-gradient-to-b from-primary via-accent to-transparent" />
                {sessionReplayEvents.map((event, i) => {
                  const EventIcon = getEventIcon(event.eventType)
                  const severityColor = event.severity === 'positive' ? 'bg-emerald-500/20 text-emerald-400 ring-emerald-500/40' :
                                     event.severity === 'negative' ? 'bg-amber-500/20 text-amber-400 ring-amber-500/40' :
                                     'bg-primary/20 text-primary ring-primary/40'
                  return (
                    <motion.div
                      key={i}
                      variants={fadeUp}
                      custom={i}
                      className="relative mb-4 last:mb-0 cursor-pointer hover:bg-white/[0.02] rounded-xl p-3 transition-colors"
                      onClick={() => {
                        // Scroll to event (placeholder for future video replay)
                        console.log('Jump to timestamp:', formatTimestamp(event.timestamp))
                      }}
                    >
                      <span className={`absolute -left-6 top-3 flex h-4 w-4 items-center justify-center rounded-full ring-1 ${severityColor}`}>
                        <EventIcon className="h-2.5 w-2.5" />
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-white/60">{formatTimestamp(event.timestamp)}</span>
                        <span className={`text-sm font-medium ${
                          event.severity === 'positive' ? 'text-emerald-400' :
                          event.severity === 'negative' ? 'text-amber-400' :
                          'text-white'
                        }`}>
                          {event.value}
                        </span>
                        <span className="text-xs text-white/40 capitalize">{event.category.replace('_', ' ')}</span>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-white/40">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No timeline events recorded</p>
              </div>
            )}
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="glass rounded-3xl p-7"
          >
            <SectionTitle>Score Breakdown</SectionTitle>
            {scoreBreakdown.length > 0 ? (
              <div className="space-y-4">
                {scoreBreakdown.map((item, i) => (
                  <motion.div
                    key={item.metric}
                    variants={fadeUp}
                    custom={i}
                    className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/5"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-medium text-white">{item.metric}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-white/40">{item.weight}% weight</span>
                        <span className={`text-sm font-bold ${
                          item.finalScore >= 80 ? 'text-emerald-400' :
                          item.finalScore >= 60 ? 'text-amber-400' :
                          'text-red-400'
                        }`}>
                          {item.finalScore}/100
                        </span>
                      </div>
                    </div>
                    <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${item.finalScore}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: i * 0.1 }}
                        className={`h-full rounded-full ${
                          item.finalScore >= 80 ? 'bg-emerald-500' :
                          item.finalScore >= 60 ? 'bg-amber-500' :
                          'bg-red-500'
                        }`}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-white/60">Raw: {item.rawValue.toFixed(0)}</span>
                      <span className="text-white/60">Weighted: {item.weightedScore.toFixed(1)}</span>
                    </div>
                    {item.deductions.length > 0 && (
                      <div className="mt-3 space-y-1 border-t border-white/10 pt-3">
                        {item.deductions.map((deduction, j) => (
                          <div key={j} className="flex items-center justify-between text-xs">
                            <span className="text-amber-400">-{deduction.amount}</span>
                            <span className="text-white/60">{deduction.reason}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-white/40">
                <Trophy className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No score breakdown available</p>
              </div>
            )}
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="glass rounded-3xl p-7"
          >
            <SectionTitle>Achievements</SectionTitle>
            <div className="grid grid-cols-2 gap-4">
              {badges.map((b, i) => (
                <motion.div
                  key={b.label}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -5, scale: 1.03 }}
                  className="flex flex-col items-center gap-2 rounded-2xl bg-[linear-gradient(135deg,oklch(0.5_0.18_260_/_0.2),oklch(0.5_0.2_300_/_0.12))] p-5 text-center ring-1 ring-primary/25"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 ring-1 ring-primary/40">
                    <b.icon className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm font-semibold text-white">{b.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* suggestions */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="glass mt-6 rounded-3xl p-7"
        >
          <SectionTitle>Suggestions For Your Next Speech</SectionTitle>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {suggestions.map((s, i) => (
              <motion.div
                key={s}
                variants={fadeUp}
                custom={i}
                className="flex items-center gap-3 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/5"
              >
                <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-emerald-500/20">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                </span>
                <span className="text-sm text-white">{s}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* bottom buttons */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <GlowButton onClick={() => navigate("/ai-public-speaking/arena")} className="px-7 py-4">
            <RefreshCw className="h-5 w-5" />
            Practice Again
          </GlowButton>
          <GlowButton
            variant="glass"
            onClick={() => navigate("/")}
            className="px-7 py-4"
          >
            <Home className="h-5 w-5" />
            Back to Home
          </GlowButton>
        </div>
      </div>
    </main>
  )
}
