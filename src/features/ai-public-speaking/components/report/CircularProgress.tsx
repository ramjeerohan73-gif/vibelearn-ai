import { useRef } from "react"
import { motion, useInView } from "framer-motion"
import { AnimatedNumber } from "./AnimatedNumber"

export function CircularProgress({
  value,
  label,
  size = 120,
  stroke = 9,
  delay = 0,
}: {
  value: number
  label: string
  size?: number
  stroke?: number
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: "-40px" })
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const gid = `grad-${label.replace(/\s+/g, "")}`

  return (
    <div ref={ref} className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="oklch(0.65 0.2 258)" />
              <stop offset="100%" stopColor="oklch(0.64 0.22 300)" />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="oklch(0.98 0.02 265 / 0.1)"
            strokeWidth={stroke}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#${gid})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={inView ? { strokeDashoffset: circ - (value / 100) * circ } : {}}
            transition={{ duration: 1.4, delay, ease: [0.22, 1, 0.36, 1] }}
            style={{ filter: "drop-shadow(0 0 6px oklch(0.62 0.2 275 / 0.6))" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold tracking-tight">
            <AnimatedNumber value={value} suffix="%" />
          </span>
        </div>
      </div>
      <span className="text-center text-sm font-medium text-white">
        {label}
      </span>
    </div>
  )
}
