import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from '../../ui/icons'
import { useEffect, useRef, useState } from 'react'

interface Option {
  value: string
  label: string
}

interface CapsuleDropdownProps {
  label: string
  value: string
  options: Option[]
  onChange: (value: string) => void
}

export function CapsuleDropdown({
  label,
  value,
  options,
  onChange,
}: CapsuleDropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const selected = options.find((o) => o.value === value)

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-white/80"
      >
        <span className="text-slate-500">{label}</span>
        <span>{selected?.label ?? 'Choose'}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="absolute left-0 top-full z-50 mt-1 max-h-48 min-w-[180px] overflow-auto rounded-xl border border-slate-200/90 bg-white py-1 shadow-xl"
          >
            {options.map((opt) => (
              <li key={opt.value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value)
                    setOpen(false)
                  }}
                  className={`w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-slate-50 ${
                    opt.value === value
                      ? 'bg-blue-50/80 font-semibold text-blue-700'
                      : 'text-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
