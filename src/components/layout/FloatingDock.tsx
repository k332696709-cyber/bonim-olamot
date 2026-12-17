'use client'

import { useEffect, useState } from 'react'
import { BotChat } from '@/components/home/BotChat'
import { useA11ySettings } from './AccessibilityPanel'

/**
 * Floating buttons docked to the bottom corner of every page: for now the smart assistant.
 * A donations button will join it later. The accessibility controls live inside the accessibility
 * statement page, but saved preferences are applied here on every page (via useA11ySettings).
 */
export function FloatingDock({ locale }: { locale: string }) {
  const he = locale === 'he'
  const [open, setOpen] = useState(false)
  const [chatMounted, setChatMounted] = useState(false) // keep the chat alive after the first open
  useA11ySettings() // applies saved accessibility preferences on every page load

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const toggle = () => {
    setChatMounted(true)
    setOpen((o) => !o)
  }

  const assistantLabel = he ? 'העוזר החכם של בונים עולמות' : 'Bonim Olamot smart assistant'

  const fab =
    'pointer-events-auto group relative w-14 h-14 rounded-full text-white shadow-[0_10px_30px_rgba(0,0,0,0.35)] ' +
    'flex items-center justify-center transition-transform duration-200 hover:scale-105 ' +
    'focus:outline-none focus-visible:ring-4 focus-visible:ring-navy-300'

  const closeIcon = (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )

  const panel = 'pointer-events-auto w-[calc(100vw-2rem)] max-w-sm max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-[32px]'

  return (
    <div className="a11y-dock fixed z-40 bottom-4 start-4 flex flex-col items-start gap-3 pointer-events-none">
      {chatMounted && (
        <div id="smart-assistant-panel" role="dialog" aria-label={assistantLabel} hidden={!open} className={panel}>
          <BotChat locale={locale} onClose={() => setOpen(false)} />
        </div>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-label={assistantLabel}
        aria-expanded={open}
        aria-controls="smart-assistant-panel"
        title={assistantLabel}
        className={`${fab} bg-burgundy-500 hover:bg-burgundy-600`}
      >
        {open ? (
          closeIcon
        ) : (
          /* speech bubble with a sparkle = "smart" chat */
          <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 3C6.9 3 2.8 6.6 2.8 11c0 2.3 1.1 4.4 2.9 5.8-.1 1.2-.6 2.4-1.5 3.4-.2.3 0 .8.4.8 1.9 0 3.5-.7 4.7-1.6.9.2 1.7.3 2.7.3 5.1 0 9.2-3.6 9.2-8S17.1 3 12 3z" />
            <path className="text-burgundy-500 group-hover:text-burgundy-600" fill="currentColor" d="M12 6.8l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
          </svg>
        )}
      </button>
    </div>
  )
}
