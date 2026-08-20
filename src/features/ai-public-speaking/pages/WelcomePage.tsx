import { motion } from "framer-motion"
import { ArrowRight, Sparkles, Mic, BarChart3, Users } from "lucide-react"
import { AmbientBackground } from "../components/AmbientBackground"
import { GlowButton } from "../components/GlowButton"

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
}
const item = {
  hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
  },
}

const highlights = [
  { icon: Mic, label: "Realistic Arena" },
  { icon: BarChart3, label: "AI Analytics" },
  { icon: Users, label: "100K Audience" },
]

export function WelcomePage() {
  const navigate = (path: string) => {
    window.history.pushState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6">
      <AmbientBackground density={40} />

      {/* moving top spotlight */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-1/3 left-1/2 h-[80vh] w-[60vw] -translate-x-1/2"
        style={{
          background:
            "conic-gradient(from 90deg at 50% 0%, transparent 0deg, oklch(0.7 0.16 275 / 0.16) 20deg, transparent 60deg)",
          filter: "blur(10px)",
        }}
        animate={{ rotate: [-8, 8, -8] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 flex max-w-4xl flex-col items-center text-center"
      >
        <motion.span
          variants={item}
          className="glass mb-8 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white"
        >
          <Sparkles className="h-4 w-4 text-primary" />
          Premium AI Public Speaking Platform
        </motion.span>

        <motion.p
          variants={item}
          className="text-2xl font-semibold text-white sm:text-3xl"
        >
          Become the best speaker
        </motion.p>

        <motion.h1
          variants={item}
          className="text-balance text-5xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl"
        >
          Welcome to the{" "}
          <span className="text-gradient">AI Speech Arena</span>
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-white md:text-xl"
        >
          Master your public speaking skills in a realistic virtual conference
          environment.
        </motion.p>

        <motion.div variants={item} className="mt-10">
          <GlowButton
            onClick={() => navigate("/ai-public-speaking/body-check")}
            className="px-10 py-5 text-lg"
          >
            Start
            <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
          </GlowButton>
        </motion.div>

        <motion.p
          variants={item}
          className="mt-8 max-w-2xl text-center text-base italic text-white/80"
        >
          Every great speaker started with a shaky first sentence. Your voice deserves to be heard. Start practicing today.
        </motion.p>

        <motion.div
          variants={item}
          className="mt-14 flex flex-wrap items-center justify-center gap-3"
        >
          {highlights.map((h) => (
            <div
              key={h.label}
              className="glass flex items-center gap-2.5 rounded-full px-5 py-2.5 text-sm text-white"
            >
              <h.icon className="h-4 w-4 text-primary" />
              {h.label}
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* bottom fade line */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </main>
  )
}
