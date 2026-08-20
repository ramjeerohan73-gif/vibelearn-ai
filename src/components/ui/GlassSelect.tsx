import { ChevronDown } from './icons'

interface GlassSelectOption {
  value: string
  label: string
}

interface GlassSelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: GlassSelectOption[]
  placeholder?: string
}

export function GlassSelect({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
}: GlassSelectProps) {
  const selectId = label.replace(/\s+/g, '-').toLowerCase()

  return (
    <div className="space-y-2">
      <label htmlFor={selectId} className="block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200/80 bg-white px-4 py-3 pr-10 text-slate-900 shadow-inner shadow-white/50 outline-none transition-all focus:border-violet-400 focus:shadow-glow-purple"
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  )
}
