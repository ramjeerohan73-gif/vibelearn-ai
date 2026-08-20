"use client"

import { Logo } from "./logo"

const NAV_LINKS = ["About Us", "Features", "Give Feedback"]

export function Navbar() {
  return (
    <header className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 md:px-8">
      <Logo />

      <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
        {NAV_LINKS.map((label) => (
          <a
            key={label}
            href="#"
            className="text-sm font-medium text-foreground/70 transition-colors hover:text-foreground"
          >
            {label}
          </a>
        ))}
      </nav>

      <a
        href="#"
        className="glass group relative inline-flex items-center rounded-full px-5 py-2 text-sm font-semibold text-foreground shadow-sm transition-all hover:shadow-md"
      >
        <span
          className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            boxShadow:
              "0 0 0 1px color-mix(in oklch, var(--brand) 60%, transparent), 0 0 22px color-mix(in oklch, var(--brand) 35%, transparent)",
          }}
        />
        <span className="gradient-text relative">Login</span>
      </a>
    </header>
  )
}
