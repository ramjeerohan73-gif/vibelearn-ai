import type { ReactNode } from 'react'

interface StepShellProps {
  children: ReactNode
  title?: string
  titleEmoji?: string
  subtitle?: string
  maxWidth?: 'md' | 'lg' | 'xl' | '2xl' | '6xl' | '7xl'
  centerTitle?: boolean
}

const maxWidthClass = {
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl',
}

export function StepShell({
  children,
  title,
  titleEmoji,
  subtitle,
  maxWidth = '7xl',
  centerTitle = true,
}: StepShellProps) {
  return (
    <div
      className={`relative z-10 mx-auto w-full px-4 py-8 sm:px-6 lg:py-12 ${maxWidthClass[maxWidth]}`}
    >
      {(title || subtitle) && (
        <header className={`mb-10 ${centerTitle ? 'text-center' : ''}`}>
          {title && (
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              <span className="text-shine-gradient">
                {title}
                {titleEmoji && (
                  <span className="ml-2 inline-block" aria-hidden>
                    {titleEmoji}
                  </span>
                )}
              </span>
            </h1>
          )}
          {subtitle && (
            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
              {subtitle}
            </p>
          )}
        </header>
      )}
      {children}
    </div>
  )
}
