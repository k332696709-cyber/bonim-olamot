'use client'

import { cn } from '@/lib/utils'

interface FormSectionProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  className?: string
}

export function FormSection({ title, subtitle, children, className }: FormSectionProps) {
  return (
    <div className={cn('bg-white rounded-2xl overflow-hidden', className)}>
      {/* Section Header */}
      <div className="bg-forest-800 px-6 py-4">
        <h2 className="text-white font-bold text-lg">{title}</h2>
        {subtitle && (
          <p className="text-forest-200 text-xs mt-0.5">{subtitle}</p>
        )}
      </div>
      {/* Section Body */}
      <div className="p-6">{children}</div>
    </div>
  )
}
