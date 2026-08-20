import type { LucideIcon } from './icons'

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  icon?: React.ComponentType<{ className?: string }>
}

export function GlassInput({ label, id, icon: Icon, className = '', ...props }: GlassInputProps) {
  const inputId = id ?? label.replace(/\s+/g, '-').toLowerCase()

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        )}
        <input
          id={inputId}
          className={`w-full rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-slate-900 shadow-inner shadow-white/50 outline-none transition-all placeholder:text-slate-400 focus:border-blue-400 focus:shadow-glow-blue ${
            Icon ? 'pl-11' : ''
          } ${className}`}
          {...props}
        />
      </div>
    </div>
  )
}
