'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'

export type AppTab = 'matches' | 'received' | 'messages' | 'me'

const ICONS: Record<AppTab, JSX.Element> = {
  matches: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
      <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
    </svg>
  ),
  received: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 13l2.5-7.5A2 2 0 0 1 7.4 4h9.2a2 2 0 0 1 1.9 1.5L21 13" />
      <path d="M3 13v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5h-5l-1.5 2.5h-5L8 13H3z" />
    </svg>
  ),
  messages: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
      <path d="M7 10h10" /><path d="M7 13h6" />
    </svg>
  ),
  me: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </svg>
  ),
}

/**
 * A signed-in candidate's app: a full-screen view over the public site, with three tabs at the
 * bottom: the smart assistant's matches, the proposals received from a matchmaker, and the
 * personal area.
 */
export function AppShell({
  he, locale, tab, onTab, unread = 0, receivedNew = false, receivedUnread = 0, children,
}: { he: boolean; locale: string; tab: AppTab; onTab: (t: AppTab) => void; unread?: number; receivedNew?: boolean; receivedUnread?: number; children: React.ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }) }, [tab])
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  const tabs: { id: AppTab; he: string; en: string }[] = [
    { id: 'matches', he: 'התאמות העוזר החכם', en: 'Smart matches' },
    { id: 'received', he: 'ההצעות שקיבלתי', en: 'Received' },
    { id: 'messages', he: 'הודעות מהאתר', en: 'Site messages' },
    { id: 'me', he: 'האזור האישי', en: 'My area' },
  ]
  const title = tabs.find((t) => t.id === tab)!

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-sand" dir={he ? 'rtl' : 'ltr'}>
      <header className="shrink-0 bg-white border-b border-forest-50 px-4 h-14 flex items-center justify-between gap-3">
        <h1 className="text-lg font-bold text-forest-800 truncate">{he ? title.he : title.en}</h1>
        <Link href={`/${locale}`} className="text-sm font-semibold text-forest-500 hover:text-forest-800 shrink-0">
          {he ? 'לאתר' : 'Site'}
        </Link>
      </header>

      <div ref={scroller} className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-5 pb-8">{children}</div>
      </div>

      <nav className="shrink-0 bg-white border-t border-forest-100 pb-[env(safe-area-inset-bottom)]" aria-label={he ? 'ניווט' : 'Navigation'}>
        <ul className="max-w-2xl mx-auto grid grid-cols-4">
          {tabs.map((t) => {
            const on = t.id === tab
            return (
              <li key={t.id}>
                <button
                  type="button" onClick={() => onTab(t.id)} aria-current={on ? 'page' : undefined}
                  className={`w-full flex flex-col items-center gap-1 py-2.5 text-[11px] sm:text-xs font-semibold transition-colors ${on ? 'text-forest-500' : 'text-forest-400 hover:text-forest-700'}`}
                >
                  <span className="relative">
                    {ICONS[t.id]}
                    {t.id === 'received' && receivedUnread > 0 && (
                      <span className="absolute -top-1 -end-2 min-w-[18px] h-[18px] px-1 rounded-full bg-forest-500 text-white text-[10px] font-bold flex items-center justify-center" aria-label={he ? 'הודעות חדשות בהצעות' : 'New messages in proposals'}>{receivedUnread}</span>
                    )}
                    {t.id === 'received' && receivedUnread === 0 && receivedNew && (
                      <span className="absolute -top-0.5 -end-1.5 flex h-3 w-3" aria-label={he ? 'יש הצעה חדשה' : 'New proposal'}>
                        <span className="absolute inline-flex h-full w-full rounded-full bg-ember-400 opacity-75 animate-ping" />
                        <span className="relative inline-flex h-3 w-3 rounded-full bg-forest-500" />
                      </span>
                    )}
                    {t.id === 'messages' && unread > 0 && (
                      <span className="absolute -top-1 -end-2 min-w-[18px] h-[18px] px-1 rounded-full bg-forest-500 text-white text-[10px] font-bold flex items-center justify-center">{unread}</span>
                    )}
                  </span>
                  <span>{he ? t.he : t.en}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
