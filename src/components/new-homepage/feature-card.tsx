"use client"

import type { LucideIcon } from "lucide-react"
import { motion } from "framer-motion"

type FeatureCardProps = {
  icon: LucideIcon
  gradient: string
  title: string
  body: string
  delay?: number
}

export function FeatureCard({
  icon: Icon,
  gradient,
  title,
  body,
  delay = 0,
}: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.6, ease: "easeOut" }}
      whileHover={{ y: -6, scale: 1.03 }}
      className="glass w-[240px] rounded-2xl p-4 shadow-[0_10px_40px_-12px_rgba(80,40,120,0.25)]"
    >
      <div className="flex items-start gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-md"
          style={{ background: gradient }}
        >
          <Icon className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
        </span>
        <p className="text-[15px] leading-snug text-foreground/80">
          <span className="font-bold text-foreground">{title} </span>
          {body}
        </p>
      </div>
    </motion.div>
  )
}
