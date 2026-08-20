import { motion } from "framer-motion"

export function Stage() {
  return (
    <div className="pointer-events-none relative z-20 w-full">
      <div className="relative mx-auto w-full max-w-5xl px-6">
        {/* Large LED screen backdrop */}
        <div
          className="relative mx-auto h-40 w-full overflow-hidden rounded-2xl md:h-52"
          style={{
            background:
              "linear-gradient(180deg, oklch(0.22 0.05 265) 0%, oklch(0.14 0.04 265) 100%)",
            boxShadow:
              "0 0 60px -10px oklch(0.55 0.2 270 / 0.55), inset 0 0 40px oklch(0.5 0.18 275 / 0.25)",
            border: "1px solid oklch(0.5 0.14 275 / 0.4)",
          }}
        >
          {/* animated LED glow sweep */}
          <motion.div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, transparent, oklch(0.6 0.2 270 / 0.28), transparent)",
            }}
            animate={{ x: ["-60%", "60%", "-60%"] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* subtle scanline texture */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent 0 3px, oklch(0.7 0.12 270 / 0.35) 3px 4px)",
            }}
          />
          {/* soft central bloom on the screen */}
          <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_40%,oklch(0.7_0.16_275_/_0.3),transparent)]" />
        </div>

        {/* Front spotlight pool washing down over the stage */}
        <motion.div
          className="absolute -bottom-10 left-1/2 h-40 w-[36rem] -translate-x-1/2 rounded-[50%] blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, oklch(0.82 0.12 255 / 0.35), transparent)",
          }}
          animate={{ opacity: [0.5, 0.85, 0.5] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Stage deck below the LED screen */}
        <div
          className="relative mx-auto mt-1 h-16 w-[94%] overflow-hidden rounded-b-2xl md:h-20"
          style={{
            background:
              "linear-gradient(180deg, oklch(0.34 0.04 262) 0%, oklch(0.2 0.03 264) 100%)",
            boxShadow: "inset 0 18px 40px -18px oklch(0.85 0.12 255 / 0.35)",
          }}
        >
          {/* floor panel lines */}
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, transparent 0 48px, oklch(0.12 0.02 264 / 0.7) 48px 50px)",
            }}
          />
        </div>

        {/* front LED edge strip */}
        <motion.div
          className="mx-auto h-1.5 w-[94%] rounded-full"
          style={{
            background:
              "linear-gradient(90deg, oklch(0.6 0.2 260), oklch(0.62 0.22 300), oklch(0.6 0.2 260))",
          }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </div>
  )
}
