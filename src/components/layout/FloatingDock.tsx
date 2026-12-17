'use client'

import { useEffect, useState } from 'react'
import { BotChat } from '@/components/home/BotChat'

/**
 * Floating buttons docked to the bottom corner of every page.
 * For now: the smart assistant. Accessibility and donations get their own buttons later.
 */
export function FloatingDock({ locale }: { locale: string }) {
  const he = locale === 'he'
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false) // keep the chat alive after the first open

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const toggle = () => {
    setMounted(true)
    setOpen((o) => !o)
  }

  const label = he ? 'העוזר החכם של בונים עולמות' : 'Bonim Olamot smart assistant'

  return (
    <div className="fixed z-40 bottom-4 start-4 flex flex-col items-start gap-3 pointer-events-none">
      {mounted && (
        <div
          id="smart-assistant-panel"
          role="dialog"
          aria-label={label}
          hidden={!open}
          className="pointer-events-auto w-[calc(100vw-2rem)] max-w-sm max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-[32px]"
        >
          <BotChat locale={locale} onClose={() => setOpen(false)} />
        </div>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-expanded={open}
        aria-controls="smart-assistant-panel"
        title={label}
        className="pointer-events-auto group relative w-14 h-14 rounded-full bg-burgundy-500 hover:bg-burgundy-600 text-white
          shadow-[0_10px_30px_rgba(0,0,0,0.35)] flex items-center justify-center transition-transform duration-200 hover:scale-105
          focus:outline-none focus-visible:ring-4 focus-visible:ring-navy-300"
      >
        {open ? (
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <>
            {/* speech bubble with a sparkle = "smart" chat */}
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M12 3C6.9 3 2.8 6.6 2.8 11c0 2.3 1.1 4.4 2.9 5.8-.1 1.2-.6 2.4-1.5 3.4-.2.3 0 .8.4.8 1.9 0 3.5-.7 4.7-1.6.9.2 1.7.3 2.7.3 5.1 0 9.2-3.6 9.2-8S17.1 3 12 3z" />
              <path className="text-burgundy-500 group-hover:text-burgundy-600" fill="currentColor" d="M12 6.8l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
            </svg>
          </>
        )}
      </button>
    </div>
  )
}
