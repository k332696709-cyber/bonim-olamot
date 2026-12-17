import type { ReactNode } from 'react'

/**
 * Page header used by inner pages: one flat navy field with a large display title (design-language skill).
 * Optional small label above, subtitle and actions below.
 */
export function PageHero({
  title,
  subtitle,
  badge,
  back,
  children,
  align = 'center',
  chips,
  className = '',
}: {
  title: ReactNode
  subtitle?: ReactNode
  badge?: ReactNode
  back?: ReactNode
  children?: ReactNode
  align?: 'center' | 'start'
  /** Short labels that drift around the header (decorative, hidden on small screens). */
  chips?: string[]
  className?: string
}) {
  const center = align === 'center'
  return (
    <div className={`hero-dark relative overflow-hidden text-white px-4 pt-14 pb-20 sm:pt-16 sm:pb-24 ${className}`}>
      {chips?.map((c, i) => (
        <span
          key={c}
          aria-hidden="true"
          className="hidden md:inline-flex absolute rounded-full bg-white/10 ring-1 ring-white/20 px-4 py-2 text-xs text-white animate-drift"
          style={{
            top: `${18 + ((i * 29) % 56)}%`,
            insetInlineStart: i % 2 === 0 ? `${4 + i * 3}%` : undefined,
            insetInlineEnd: i % 2 === 1 ? `${4 + i * 3}%` : undefined,
            animationDelay: `${i * -2.3}s`,
          }}
        >
          {c}
        </span>
      ))}
      <div className={`relative max-w-4xl mx-auto animate-fade-up ${center ? 'text-center' : 'text-start'}`}>
        {back && <div className="mb-4 text-sm text-navy-100">{back}</div>}
        {badge && (
          <p className={`font-mono text-xs sm:text-sm tracking-widest text-sand/70 mb-5 ${center ? 'text-center' : ''}`}>
            {badge}
          </p>
        )}
        <h1 className="text-4xl sm:text-6xl leading-[1.02]">{title}</h1>
        {subtitle && <p className={`text-sand/85 text-base sm:text-lg mt-4 max-w-2xl ${center ? 'mx-auto' : ''}`}>{subtitle}</p>}
        {children && <div className={`mt-6 flex flex-wrap items-center gap-3 ${center ? 'justify-center' : ''}`}>{children}</div>}
      </div>
    </div>
  )
}
