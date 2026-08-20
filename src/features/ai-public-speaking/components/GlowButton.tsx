import type { ReactNode } from "react"
import { motion } from "framer-motion"
import { cn } from "../utils"

type Variant = "primary" | "danger" | "glass"

const base =
  "group relative inline-flex items-center justify-center gap-2.5 rounded-2xl px-8 py-4 text-base font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-colors"

const variants: Record<Variant, string> = {
  primary: "text-primary-foreground",
  danger: "text-white",
  glass: "glass-strong text-white hover:text-white",
}

export function GlowButton({
  children,
  onClick,
  variant = "primary",
  className,
  type = "button",
  disabled = false,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: Variant
  className?: string
  type?: "button" | "submit"
  disabled?: boolean
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={!disabled ? { y: -3, scale: 1.02 } : undefined}
      whileTap={!disabled ? { scale: 0.97 } : undefined}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className={cn(base, variants[variant], className, disabled && "opacity-50 cursor-not-allowed")}
      disabled={disabled}
    >
      {variant === "primary" && (
        <span className="absolute inset-0 rounded-2xl bg-[linear-gradient(100deg,oklch(0.55_0.21_255),oklch(0.58_0.22_285))] shadow-[0_10px_40px_-8px_oklch(0.55_0.2_265_/_0.7),0_0_50px_-12px_oklch(0.6_0.22_295_/_0.6)] transition-all duration-300 group-hover:shadow-[0_14px_55px_-6px_oklch(0.6_0.22_270_/_0.85),0_0_70px_-8px_oklch(0.62_0.23_295_/_0.75)]" />
      )}
      {variant === "danger" && (
        <span className="absolute inset-0 rounded-2xl bg-[linear-gradient(100deg,oklch(0.55_0.24_22),oklch(0.5_0.23_10))] shadow-[0_10px_40px_-8px_oklch(0.55_0.24_25_/_0.7)] transition-all duration-300 group-hover:shadow-[0_14px_55px_-6px_oklch(0.58_0.25_25_/_0.85)]" />
      )}

      {/* sheen */}
      <span className="absolute inset-0 overflow-hidden rounded-2xl">
        <span className="absolute -left-full top-0 h-full w-1/2 skew-x-[-20deg] bg-white/25 blur-md transition-all duration-700 group-hover:left-[140%]" />
      </span>

      <span className="relative z-10 inline-flex items-center gap-2.5">
        {children}
      </span>
    </motion.button>
  )
}
