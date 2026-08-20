import { motion } from "framer-motion"

export function Lighting() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {/* ceiling rig glows */}
      <div className="absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,oklch(0.1_0.02_265),transparent)]" />
      {[20, 38, 50, 62, 80].map((left, i) => (
        <div
          key={left}
          className="absolute top-2 h-3 w-3 -translate-x-1/2 rounded-full"
          style={{
            left: `${left}%`,
            background: "oklch(0.9 0.08 85)",
            boxShadow: "0 0 16px 4px oklch(0.9 0.1 85 / 0.8)",
          }}
        />
      ))}

      {/* volumetric light rays from the ceiling */}
      {[
        { left: "30%", hue: 265, delay: 0 },
        { left: "50%", hue: 85, delay: 1.5 },
        { left: "70%", hue: 300, delay: 0.8 },
      ].map((ray, i) => (
        <motion.div
          key={i}
          className="absolute top-0 h-[70vh] w-40 origin-top"
          style={{
            left: ray.left,
            background: `linear-gradient(180deg, oklch(0.8 0.12 ${ray.hue} / 0.28), transparent 75%)`,
            clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0% 100%)",
            filter: "blur(6px)",
          }}
          animate={{ rotate: [-6, 6, -6], opacity: [0.4, 0.75, 0.4] }}
          transition={{
            duration: 10 + i * 2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: ray.delay,
          }}
        />
      ))}

      {/* soft drifting fog near the floor */}
      <motion.div
        className="absolute bottom-24 left-0 h-56 w-[140%] blur-3xl"
        style={{
          background:
            "radial-gradient(60% 100% at 30% 50%, oklch(0.5 0.12 270 / 0.25), transparent), radial-gradient(60% 100% at 70% 50%, oklch(0.5 0.14 300 / 0.22), transparent)",
        }}
        animate={{ x: ["-8%", "4%", "-8%"] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* side wall ambient glow */}
      <div className="absolute inset-y-0 left-0 w-32 bg-[linear-gradient(90deg,oklch(0.4_0.16_270_/_0.35),transparent)]" />
      <div className="absolute inset-y-0 right-0 w-32 bg-[linear-gradient(270deg,oklch(0.4_0.16_300_/_0.35),transparent)]" />
    </div>
  )
}
