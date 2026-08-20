"use client"

import { Laptop, Moon, Sun } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useState } from "react"
import { useTheme } from "../../context/ThemeContext"

const OPTIONS = [
  { value: "light", label: "Light Mode", icon: Sun },
  { value: "dark", label: "Dark Mode", icon: Moon },
  { value: "system", label: "System Mode", icon: Laptop },
] as const

export function ThemeToggle() {
  const { theme, setTheme, themes } = useTheme()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  // Map current theme to light/dark for display
  const isDarkTheme = theme === 'midnight' || theme === 'galaxy'
  const current = isDarkTheme ? OPTIONS[1] : OPTIONS[0]
  const CurrentIcon = current.icon

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.92 }}
            transition={{ duration: 0.2 }}
            className="glass flex flex-col gap-1 rounded-2xl p-1.5 shadow-xl"
          >
            {OPTIONS.map(({ value, label, icon: Icon }) => {
              const isActive = mounted && ((value === "dark" && isDarkTheme) || (value === "light" && !isDarkTheme))
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    if (value === "dark") {
                      setTheme("midnight")
                    } else if (value === "light") {
                      setTheme("neo-tech")
                    }
                    setOpen(false)
                  }}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary/15 text-foreground"
                      : "text-foreground/70 hover:bg-foreground/5 hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.08, rotate: 12 }}
        whileTap={{ scale: 0.92 }}
        aria-label="Change theme"
        aria-expanded={open}
        className="glass relative flex h-12 w-12 items-center justify-center rounded-full text-foreground shadow-lg"
      >
        <span
          className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 hover:opacity-100"
          style={{ boxShadow: "0 0 22px color-mix(in oklch, var(--brand) 45%, transparent)" }}
        />
        {mounted ? (
          <CurrentIcon className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Sun className="h-5 w-5" aria-hidden="true" />
        )}
      </motion.button>
    </div>
  )
}
