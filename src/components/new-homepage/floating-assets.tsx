"use client"

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { useEffect, type CSSProperties } from "react"

type FloatItem = {
  src: string
  alt: string
  className: string
  size: number
  depth: number
  duration: number
  rotate?: number
}

const ITEMS: FloatItem[] = [
  {
    src: "/assets/book-3d.png",
    alt: "Floating 3D book",
    className: "left-[3%] top-[26%] md:left-[6%] md:top-[28%]",
    size: 130,
    depth: 26,
    duration: 8,
    rotate: -8,
  },
  {
    src: "/assets/cap-3d.png",
    alt: "Floating graduation cap",
    className: "right-[3%] top-[24%] md:right-[7%] md:top-[26%]",
    size: 130,
    depth: 34,
    duration: 9,
    rotate: 10,
  },
  {
    src: "/assets/notebook-3d.png",
    alt: "Floating notebook",
    className: "left-[6%] bottom-[10%] md:left-[10%] md:bottom-[12%]",
    size: 96,
    depth: 20,
    duration: 10,
    rotate: -5,
  },
  {
    src: "/assets/orb-3d.png",
    alt: "Floating glass orb",
    className: "right-[8%] bottom-[14%] md:right-[12%] md:bottom-[18%]",
    size: 74,
    depth: 44,
    duration: 7,
  },
  {
    src: "/assets/orb-3d.png",
    alt: "Floating glass orb",
    className: "left-[18%] top-[52%] hidden md:block",
    size: 38,
    depth: 52,
    duration: 6,
  },
]

function ParallaxItem({
  item,
  mx,
  my,
}: {
  item: FloatItem
  mx: ReturnType<typeof useSpring>
  my: ReturnType<typeof useSpring>
}) {
  const x = useTransform(mx, (v) => v * item.depth)
  const y = useTransform(my, (v) => v * item.depth)

  return (
    <motion.div
      style={{ x, y, "--rot": `${item.rotate ?? 0}deg` } as CSSProperties}
      className={`absolute ${item.className}`}
    >
      <div
        style={{
          width: item.size,
          height: item.size,
          animation: `float ${item.duration}s ease-in-out infinite`,
        }}
        className="drop-shadow-[0_20px_30px_rgba(90,50,140,0.25)]"
      >
        <img
          src={item.src}
          alt={item.alt}
          width={item.size}
          height={item.size}
          className="h-full w-full object-contain"
        />
      </div>
    </motion.div>
  )
}

export function FloatingAssets() {
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const mx = useSpring(rawX, { stiffness: 50, damping: 20 })
  const my = useSpring(rawY, { stiffness: 50, damping: 20 })

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5
      const ny = e.clientY / window.innerHeight - 0.5
      rawX.set(nx)
      rawY.set(ny)
    }
    window.addEventListener("mousemove", onMove)
    return () => window.removeEventListener("mousemove", onMove)
  }, [rawX, rawY])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {/* glass blobs */}
      <div
        className="absolute -left-10 bottom-[18%] h-44 w-44 rounded-[42%_58%_60%_40%] opacity-60 blur-2xl"
        style={{ background: "radial-gradient(circle, color-mix(in oklch, var(--brand-2) 55%, transparent), transparent 70%)" }}
      />
      <div
        className="absolute -right-12 top-[42%] h-52 w-52 rounded-[58%_42%_45%_55%] opacity-50 blur-2xl"
        style={{ background: "radial-gradient(circle, color-mix(in oklch, var(--brand) 50%, transparent), transparent 70%)" }}
      />

      {/* dotted grid */}
      <div
        className="absolute bottom-[16%] left-[7%] hidden h-16 w-16 opacity-50 md:block"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in oklch, var(--brand) 60%, transparent) 1.5px, transparent 1.5px)",
          backgroundSize: "14px 14px",
        }}
      />

      {/* AI particles */}
      {[
        "left-[28%] top-[30%]",
        "right-[26%] top-[40%]",
        "left-[40%] bottom-[22%]",
        "right-[34%] bottom-[28%]",
        "left-[22%] top-[62%]",
      ].map((pos, i) => (
        <span
          key={i}
          className={`absolute ${pos} h-1.5 w-1.5 rounded-full`}
          style={{
            background: "var(--brand)",
            boxShadow: "0 0 10px 2px color-mix(in oklch, var(--brand) 60%, transparent)",
            animation: `float ${5 + i}s ease-in-out ${i * 0.6}s infinite`,
          }}
        />
      ))}

      {ITEMS.map((item, i) => (
        <ParallaxItem key={i} item={item} mx={mx} my={my} />
      ))}
    </div>
  )
}
