"use client"

import { motion } from "framer-motion"

const PINK = "text-[#db2777] dark:text-[#f472b6]"
const BLACK = "text-foreground"

const LINES = [
  [
    { text: "Learn to Speak", color: PINK },
    { text: "Confidently", color: BLACK },
  ],
  [
    { text: "with Your Personal", color: PINK },
    { text: "AI Voice Tutor", color: BLACK },
  ],
] as const

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.04, delayChildren: 0.1 },
  },
}

const letter = {
  hidden: { opacity: 0, y: "0.5em", rotateX: -90, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: "0em",
    rotateX: 0,
    filter: "blur(0px)",
    transition: { type: "spring" as const, damping: 14, stiffness: 200 },
  },
}

function AnimatedWord({ word, className }: { word: string; className: string }) {
  return (
    <span
      className={className}
      style={{ display: "inline-block", whiteSpace: "nowrap" }}
    >
      {word.split("").map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          variants={letter}
          style={{ display: "inline-block", transformStyle: "preserve-3d" }}
        >
          {char}
        </motion.span>
      ))}
    </span>
  )
}

export function AnimatedHeadline() {
  return (
    <motion.h1
      initial="hidden"
      animate="show"
      variants={container}
      className="text-balance text-center text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl md:text-5xl lg:text-[3.5rem]"
      style={{ perspective: 600 }}
    >
      {LINES.map((segments, li) => (
        <span key={li} className="block">
          {segments.map((seg, si) => (
            <span key={si}>
              {seg.text.split(" ").map((word, wi, arr) => (
                <span key={wi}>
                  <AnimatedWord word={word} className={seg.color} />
                  {(wi < arr.length - 1 || si < segments.length - 1) && (
                    <span style={{ display: "inline-block" }}>{"\u00A0"}</span>
                  )}
                </span>
              ))}
            </span>
          ))}
        </span>
      ))}
    </motion.h1>
  )
}
