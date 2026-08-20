"use client"

import { BookOpen, LineChart, PenSquare, Target } from "lucide-react"
import { motion } from "framer-motion"
import { AiVoiceOrb } from "./ai-voice-orb"
import { AnimatedHeadline } from "./animated-headline"
import { FeatureCard } from "./feature-card"
import { FloatingAssets } from "./floating-assets"

const FEATURES = [
  {
    icon: BookOpen,
    gradient: "linear-gradient(145deg, #8b5cf6, #a855f7)",
    title: "Understand",
    body: "any concept in seconds",
    pos: "left-[3%] top-[34%] xl:left-[7%]",
    delay: 0.5,
  },
  {
    icon: Target,
    gradient: "linear-gradient(145deg, #fb923c, #f97316)",
    title: "Prepare for",
    body: "exams with AI practice",
    pos: "right-[3%] top-[34%] xl:right-[7%]",
    delay: 0.6,
  },
  {
    icon: PenSquare,
    gradient: "linear-gradient(145deg, #34d399, #10b981)",
    title: "Get",
    body: "help with homework and doubts",
    pos: "left-[3%] top-[58%] xl:left-[7%]",
    delay: 0.7,
  },
  {
    icon: LineChart,
    gradient: "linear-gradient(145deg, #38bdf8, #3b82f6)",
    title: "Track your",
    body: "progress and improve daily",
    pos: "right-[3%] top-[58%] xl:right-[7%]",
    delay: 0.8,
  },
] as const

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[calc(100vh-5rem)] flex-col items-center overflow-hidden px-5 pb-16 pt-6 md:pt-2">
      <FloatingAssets />

      {/* Headline + subtitle */}
      <div className="relative z-20 mx-auto max-w-3xl text-center">
        <AnimatedHeadline />
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="mx-auto mt-6 max-w-xl text-pretty text-lg text-foreground/65 md:text-xl"
        >
          Your personal AI tutor that understands you, helps you learn and grows
          with you.
        </motion.p>
      </div>

      {/* Center AI voice orb hero */}
      <div className="relative z-20 mt-10 flex flex-1 items-center justify-center md:mt-6">
        <AiVoiceOrb />
      </div>

      {/* Premium CTA */}
      <motion.a
        href="#"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        className="group relative z-20 mt-10 inline-flex rounded-full p-[1.5px]"
        style={{
          background:
            "linear-gradient(120deg, var(--brand), var(--brand-2), var(--brand-3))",
        }}
      >
        <span className="glass relative flex items-center gap-2 rounded-full px-7 py-3 text-base font-semibold text-foreground transition-all duration-300 group-hover:bg-transparent group-hover:text-white">
          <span
            className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                "linear-gradient(120deg, var(--brand), var(--brand-2), var(--brand-3))",
              boxShadow:
                "0 0 30px color-mix(in oklch, var(--brand) 55%, transparent)",
            }}
          />
          <span className="relative">Start Speaking Now</span>
        </span>
      </motion.a>

      {/* Floating feature cards (large screens) */}
      <div className="pointer-events-none absolute inset-0 z-20 hidden lg:block">
        {FEATURES.map((f) => (
          <div key={f.title + f.body} className={`pointer-events-auto absolute ${f.pos}`}>
            <FeatureCard
              icon={f.icon}
              gradient={f.gradient}
              title={f.title}
              body={f.body}
              delay={f.delay}
            />
          </div>
        ))}
      </div>

      {/* Feature cards (small screens) */}
      <div className="relative z-20 mt-14 grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
        {FEATURES.map((f) => (
          <div key={f.title + f.body} className="flex justify-center">
            <FeatureCard
              icon={f.icon}
              gradient={f.gradient}
              title={f.title}
              body={f.body}
              delay={f.delay}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
