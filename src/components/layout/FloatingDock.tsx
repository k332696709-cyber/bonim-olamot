'use client'

import { useEffect, useState } from 'react'
import { BotChat } from '@/components/home/BotChat'
import { AccessibilityPanel, useA11ySettings } from './AccessibilityPanel'

type PanelId = 'assistant' | 'a11y'

/**
 * Floating buttons docked to the bottom corner of every page:
 * smart assistant and accessibility. A donations button will join them later.
 * Only one panel is open at a time.
 */
export function FloatingDock({ locale }: { locale: string }) {
  const he = locale === 'he'
  const [open, setOpen] = useState<PanelId | null>(null)
  const [chatMounted, setChatMounted] = useState(false) // keep the chat alive after the first open
  const [a11y, setA11y] = useA11ySettings() // also applies saved preferences on every page load

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const toggle = (id: PanelId) => {
    if (id === 'assistant') setChatMounted(true)
    setOpen((o) => (o === id ? null : id))
  }

  const assistantLabel = he ? 'העוזר החכם של בונים עולמות' : 'Bonim Olamot smart assistant'
  const a11yLabel = he ? 'תפריט נגישות' : 'Accessibility menu'

  const fab =
    'pointer-events-auto group relative w-14 h-14 rounded-full text-white shadow-[0_10px_30px_rgba(0,0,0,0.35)] ' +
    'flex items-center justify-center transition-transform duration-200 hover:scale-105 ' +
    'focus:outline-none focus-visible:ring-4 focus-visible:ring-navy-300'

  const closeIcon = (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )

  const panel = 'pointer-events-auto w-[calc(100vw-2rem)] max-w-sm max-h-[calc(100dvh-10rem)] overflow-y-auto rounded-[32px]'

  return (
    <div className="a11y-dock fixed z-40 bottom-4 start-4 flex flex-col items-start gap-3 pointer-events-none">
      {chatMounted && (
        <div id="smart-assistant-panel" role="dialog" aria-label={assistantLabel} hidden={open !== 'assistant'} className={panel}>
          <BotChat locale={locale} onClose={() => setOpen(null)} />
        </div>
      )}

      {open === 'a11y' && (
        <div id="accessibility-panel" role="dialog" aria-label={a11yLabel} className={panel}>
          <AccessibilityPanel locale={locale} settings={a11y} setSettings={setA11y} onClose={() => setOpen(null)} />
        </div>
      )}

      <button
        type="button"
        onClick={() => toggle('a11y')}
        aria-label={a11yLabel}
        aria-expanded={open === 'a11y'}
        aria-controls="accessibility-panel"
        title={a11yLabel}
        className={`${fab} bg-navy-700 hover:bg-navy-600`}
      >
        {open === 'a11y' ? (
          closeIcon
        ) : (
          /* universal access figure */
          <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <circle cx="12" cy="4.2" r="2.2" />
            <path d="M4 8.2c0-.6.5-1 1-1 .1 0 .2 0 .3.1 2 .6 4.1.9 6.7.9s4.7-.3 6.7-.9c.1-.1.2-.1.3-.1.6 0 1 .5 1 1 0 .4-.3.8-.7.9-1.4.5-2.8.8-4.1.9v3.2l1.7 6.4c.1.5-.2 1-.7 1.2-.5.1-1-.2-1.2-.7L12 14.9l-2.3 5c-.2.5-.7.8-1.2.7-.5-.2-.8-.7-.7-1.2l1.7-6.4V9.9C8.2 9.8 6.8 9.5 5.4 9c-.4-.1-.7-.5-.7-.9z" />
          </svg>
        )}
      </button>

      <button
        type="button"
        onClick={() => toggle('assistant')}
        aria-label={assistantLabel}
        aria-expanded={open === 'assistant'}
        aria-controls="smart-assistant-panel"
        title={assistantLabel}
        className={`${fab} bg-burgundy-500 hover:bg-burgundy-600`}
      >
        {open === 'assistant' ? (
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
