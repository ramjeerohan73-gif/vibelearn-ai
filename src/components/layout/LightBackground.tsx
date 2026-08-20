/** Static light gradient only — no spinning orbs (student + gateway) */
export function LightBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 bg-gradient-to-br from-slate-50/80 via-white to-blue-50/40"
      aria-hidden
    />
  )
}
