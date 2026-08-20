import { useEffect, useMemo, useState } from "react"

type Behavior = "idle" | "clap" | "notes"

type Spectator = {
  behavior: Behavior
  delay: number
  hue: number
  light: number
}

function Spectator({
  scale,
  s,
}: {
  scale: number
  s: Spectator
}) {
  const anim =
    s.behavior === "clap"
      ? "crowd-clap"
      : s.behavior === "notes"
        ? "crowd-notes"
        : "crowd-sway"

  const color = `oklch(${s.light} 0.03 ${s.hue})`

  return (
    <div
      className={anim}
      style={{
        width: 18 * scale,
        height: 30 * scale,
        animationDelay: `${s.delay}s`,
        animationDuration:
          s.behavior === "clap" ? `${0.5 + s.delay * 0.15}s` : `${3 + s.delay}s`,
        position: "relative",
        flex: "0 0 auto",
      }}
    >
      {/* head */}
      <div
        style={{
          width: 8 * scale,
          height: 8 * scale,
          borderRadius: "50%",
          background: color,
          margin: "0 auto",
        }}
      />
      {/* shoulders / torso */}
      <div
        style={{
          width: 18 * scale,
          height: 18 * scale,
          marginTop: 1 * scale,
          background: color,
          borderRadius: `${9 * scale}px ${9 * scale}px ${4 * scale}px ${4 * scale}px`,
        }}
      />
      {/* raised hands for clappers */}
      {s.behavior === "clap" && (
        <>
          <span
            className="crowd-clap"
            style={{
              position: "absolute",
              top: -3 * scale,
              left: 1 * scale,
              width: 4 * scale,
              height: 8 * scale,
              borderRadius: 999,
              background: color,
              animationDelay: `${s.delay}s`,
            }}
          />
          <span
            className="crowd-clap"
            style={{
              position: "absolute",
              top: -3 * scale,
              right: 1 * scale,
              width: 4 * scale,
              height: 8 * scale,
              borderRadius: 999,
              background: color,
              animationDelay: `${s.delay + 0.1}s`,
            }}
          />
        </>
      )}
    </div>
  )
}

function makeRow(count: number, seed: number): Spectator[] {
  const rand = (n: number) => {
    const x = Math.sin(seed * 99 + n * 12.9898) * 43758.5453
    return x - Math.floor(x)
  }
  return Array.from({ length: count }).map((_, i) => {
    const r = rand(i)
    const behavior: Behavior =
      r > 0.9 ? "clap" : r > 0.78 ? "notes" : "idle"
    return {
      behavior,
      delay: rand(i + 100) * 2.5,
      hue: 250 + rand(i + 7) * 60,
      light: 0.32 + rand(i + 3) * 0.14,
    }
  })
}

export function Audience() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const rows = 26
  const data = useMemo(
    () =>
      Array.from({ length: rows }).map((_, r) => {
        const t = r / rows
        const perRow = Math.round(30 + t * 40)
        return {
          people: makeRow(perRow, r + 1),
          scale: 1 - t * 0.6,
          brightness: 1 - t * 0.5,
          gap: 12 - t * 8,
        }
      }),
    [],
  )

  if (!mounted) return null

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-start gap-[4px] overflow-hidden"
      style={{
        transform: "perspective(1100px) rotateX(38deg)",
        transformOrigin: "top center",
      }}
    >
      {data.map((row, i) => (
        <div
          key={i}
          className="flex items-end justify-center"
          style={{
            gap: `${row.gap}px`,
            opacity: row.brightness,
            filter: `brightness(${row.brightness})`,
          }}
        >
          {row.people.map((s, j) => (
            <Spectator key={j} scale={row.scale} s={s} />
          ))}
        </div>
      ))}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-gray-900 via-gray-900/70 to-transparent" />
    </div>
  )
}
