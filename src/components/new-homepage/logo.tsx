export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-full">
        <span
          className="absolute inset-0 rounded-full p-[2px]"
          style={{
            background:
              "conic-gradient(from 140deg, var(--brand), var(--brand-2), var(--brand-3), var(--brand))",
          }}
        >
          <span className="block h-full w-full rounded-full bg-background" />
        </span>
        <span className="relative flex items-end gap-[2px]" aria-hidden="true">
          {[10, 16, 22, 14].map((h, i) => (
            <span
              key={i}
              className="w-[2.5px] origin-bottom rounded-full"
              style={{
                height: h,
                background: "linear-gradient(var(--brand), var(--brand-2))",
                animation: `eq 1.3s ease-in-out ${i * 0.16}s infinite`,
              }}
            />
          ))}
        </span>
      </span>
      <span className="text-2xl font-bold tracking-tight">
        <span className="text-foreground">Vib</span>
        <span className="gradient-text">Learn</span>
      </span>
    </div>
  )
}
