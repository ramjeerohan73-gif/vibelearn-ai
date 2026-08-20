"use client"

import { Mic } from "lucide-react"
import { motion } from "framer-motion"

export function AiVoiceOrb() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.5, duration: 0.7, ease: "easeOut" }}
      className="relative flex items-center justify-center"
    >
      {/* Neural energy halo */}
      <div
        aria-hidden="true"
        className="animate-pulse-ring pointer-events-none absolute h-[230px] w-[230px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklch, var(--brand-2) 45%, transparent), transparent 65%)",
        }}
      />
      <div
        aria-hidden="true"
        className="animate-pulse-ring pointer-events-none absolute h-[230px] w-[230px] rounded-full"
        style={{
          animationDelay: "1.4s",
          background:
            "radial-gradient(circle, color-mix(in oklch, var(--brand) 40%, transparent), transparent 65%)",
        }}
      />

      {/* Orbiting neural dots */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute h-[210px] w-[210px]"
        animate={{ rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
      >
        {[0, 72, 144, 216, 288].map((deg) => (
          <span
            key={deg}
            className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full"
            style={{
              transform: `rotate(${deg}deg) translateY(-105px)`,
              background: "var(--brand-2)",
              boxShadow: "0 0 10px var(--brand-2)",
            }}
          />
        ))}
      </motion.div>

      {/* Floating orb */}
      <motion.button
        type="button"
        aria-label="Start speaking with your AI voice tutor"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        animate={{ y: [0, -12, 0] }}
        transition={{
          y: { duration: 5, repeat: Infinity, ease: "easeInOut" },
        }}
        className="group relative grid h-40 w-40 place-items-center rounded-full md:h-44 md:w-44"
      >
        {/* Gradient ring */}
        <span
          className="absolute inset-0 rounded-full p-[2px]"
          style={{
            background:
              "linear-gradient(135deg, var(--brand), var(--brand-2), var(--brand-3))",
            boxShadow:
              "0 20px 60px color-mix(in oklch, var(--brand) 45%, transparent)",
          }}
        >
          <span className="block h-full w-full rounded-full bg-background/40" />
        </span>

        {/* Glass core */}
        <span
          className="glass absolute inset-[10px] rounded-full"
          style={{
            background:
              "linear-gradient(145deg, color-mix(in oklch, var(--brand) 55%, transparent), color-mix(in oklch, var(--brand-2) 55%, transparent))",
          }}
        />

        {/* Inner glow on hover */}
        <span
          className="pointer-events-none absolute inset-[10px] rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            boxShadow:
              "0 0 45px color-mix(in oklch, var(--brand-2) 70%, transparent), inset 0 0 30px color-mix(in oklch, var(--brand) 50%, transparent)",
          }}
        />

        {/* Mic icon */}
        <Mic
          className="relative h-14 w-14 text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)] md:h-16 md:w-16"
          strokeWidth={1.75}
        />

        {/* Top sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-3 h-10 w-20 -translate-x-1/2 rounded-full opacity-60 blur-md"
          style={{
            background:
              "linear-gradient(to bottom, rgba(255,255,255,0.9), transparent)",
          }}
        />
      </motion.button>
    </motion.div>
  )
}
