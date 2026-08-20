import { useEffect, useState } from "react"
import { motion } from "framer-motion"

type Particle = {
  id: number
  x: number
  y: number
  size: number
  duration: number
  delay: number
  drift: number
}

export function AmbientBackground({
  density = 34,
  className = "",
}: {
  density?: number
  className?: string
}) {
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    const next: Particle[] = Array.from({ length: density }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 12 + 10,
      delay: Math.random() * 8,
      drift: Math.random() * 40 - 20,
    }))
    setParticles(next)
  }, [density])

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 overflow-hidden ${className}`}
    >
      {/* base gradient wash */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_-10%,oklch(0.24_0.07_270)_0%,oklch(0.16_0.035_265)_45%,oklch(0.11_0.03_265)_100%)]" />

      {/* ambient blooms */}
      <motion.div
        className="absolute -top-40 -left-32 h-[42rem] w-[42rem] rounded-full blur-[120px]"
        style={{ background: "radial-gradient(circle, oklch(0.55 0.2 260 / 0.5), transparent 70%)" }}
        animate={{ opacity: [0.35, 0.6, 0.35], scale: [1, 1.1, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-52 -right-24 h-[46rem] w-[46rem] rounded-full blur-[130px]"
        style={{ background: "radial-gradient(circle, oklch(0.55 0.22 300 / 0.45), transparent 70%)" }}
        animate={{ opacity: [0.3, 0.55, 0.3], scale: [1.05, 1, 1.05] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />

      {/* faint grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(oklch(0.9 0.02 260) 1px, transparent 1px), linear-gradient(90deg, oklch(0.9 0.02 260) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(100% 80% at 50% 0%, black, transparent 80%)",
        }}
      />

      {/* floating dust */}
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full bg-primary/70"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            boxShadow: "0 0 8px oklch(0.7 0.18 275 / 0.8)",
          }}
          animate={{ y: [0, -60, 0], x: [0, p.drift, 0], opacity: [0, 0.9, 0] }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  )
}
