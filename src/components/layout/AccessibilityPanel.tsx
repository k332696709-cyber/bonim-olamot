'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export interface A11ySettings {
  textSize: number // 0..4, each step = +12.5% of the base font size
  contrast: 'off' | 'dark' | 'light'
  grayscale: boolean
  links: boolean
  font: boolean
  spacing: boolean
  noMotion: boolean
  cursor: boolean
}

export const A11Y_DEFAULTS: A11ySettings = {
  textSize: 0,
  contrast: 'off',
  grayscale: false,
  links: false,
  font: false,
  spacing: false,
  noMotion: false,
  cursor: false,
}

const STORAGE_KEY = 'bo-a11y'

/** Loads saved preferences, applies them to <html>, and saves changes. Runs on every page. */
export function useA11ySettings() {
  const [s, setS] = useState<A11ySettings>(A11Y_DEFAULTS)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setS({ ...A11Y_DEFAULTS, ...JSON.parse(raw) })
    } catch {}
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    const el = document.documentElement
    el.style.fontSize = s.textSize ? `${100 + s.textSize * 12.5}%` : ''
    el.classList.toggle('a11y-contrast-dark', s.contrast === 'dark')
    el.classList.toggle('a11y-contrast-light', s.contrast === 'light')
    el.classList.toggle('a11y-grayscale', s.grayscale)
    el.classList.toggle('a11y-links', s.links)
    el.classList.toggle('a11y-font', s.font)
    el.classList.toggle('a11y-spacing', s.spacing)
    el.classList.toggle('a11y-no-motion', s.noMotion)
    el.classList.toggle('a11y-cursor', s.cursor)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
    } catch {}
  }, [s, loaded])

  return [s, setS] as const
}

export function AccessibilityPanel({
  locale,
  settings: s,
  setSettings: set,
  onClose,
}: {
  locale: string
  settings: A11ySettings
  setSettings: (v: A11ySettings) => void
  onClose: () => void
}) {
  const he = locale === 'he'

  const toggles: { key: 'grayscale' | 'links' | 'font' | 'spacing' | 'noMotion' | 'cursor'; label: string }[] = [
    { key: 'grayscale', label: he ? 'גווני אפור' : 'Grayscale' },
    { key: 'links', label: he ? 'הדגשת קישורים' : 'Highlight links' },
    { key: 'font', label: he ? 'גופן קריא' : 'Readable font' },
    { key: 'spacing', label: he ? 'ריווח שורות ואותיות' : 'Line and letter spacing' },
    { key: 'noMotion', label: he ? 'עצירת אנימציות' : 'Stop animations' },
    { key: 'cursor', label: he ? 'סמן עכבר גדול' : 'Large cursor' },
  ]

  const btn =
    'rounded-xl border px-3 py-2.5 text-sm font-medium text-start transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-400'
  const on = 'bg-navy-700 border-navy-700 text-white'
  const off = 'bg-white border-navy-100 text-navy-800 hover:bg-navy-50'

  return (
    <div className="rounded-[28px] bg-[#f1f1f1] text-navy-800 shadow-[0_40px_80px_rgba(0,0,0,0.45)] overflow-hidden" dir={he ? 'rtl' : 'ltr'}>
      <div className="bg-navy-700 text-white px-5 py-4 flex items-center gap-3">
        <h2 className="flex-1 font-bold text-base">{he ? 'התאמות נגישות' : 'Accessibility options'}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={he ? 'סגירת תפריט הנגישות' : 'Close accessibility menu'}
          className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="p-4 flex flex-col gap-4">
        <div>
          <p className="text-xs font-semibold text-navy-500 mb-2">{he ? 'גודל טקסט' : 'Text size'}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={`${btn} ${off} flex-1 text-center`}
              disabled={s.textSize <= 0}
              onClick={() => set({ ...s, textSize: Math.max(0, s.textSize - 1) })}
              aria-label={he ? 'הקטנת טקסט' : 'Smaller text'}
            >
              A−
            </button>
            <span className="w-16 text-center text-sm" aria-live="polite">{100 + s.textSize * 12.5}%</span>
            <button
              type="button"
              className={`${btn} ${off} flex-1 text-center`}
              disabled={s.textSize >= 4}
              onClick={() => set({ ...s, textSize: Math.min(4, s.textSize + 1) })}
              aria-label={he ? 'הגדלת טקסט' : 'Larger text'}
            >
              A+
            </button>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-navy-500 mb-2">{he ? 'ניגודיות' : 'Contrast'}</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={s.contrast === 'dark'}
              className={`${btn} ${s.contrast === 'dark' ? on : off}`}
              onClick={() => set({ ...s, contrast: s.contrast === 'dark' ? 'off' : 'dark' })}
            >
              {he ? 'ניגודיות כהה' : 'Dark contrast'}
            </button>
            <button
              type="button"
              aria-pressed={s.contrast === 'light'}
              className={`${btn} ${s.contrast === 'light' ? on : off}`}
              onClick={() => set({ ...s, contrast: s.contrast === 'light' ? 'off' : 'light' })}
            >
              {he ? 'ניגודיות בהירה' : 'Light contrast'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {toggles.map((t) => (
            <button
              key={t.key}
              type="button"
              aria-pressed={s[t.key]}
              className={`${btn} ${s[t.key] ? on : off}`}
              onClick={() => set({ ...s, [t.key]: !s[t.key] })}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => set(A11Y_DEFAULTS)}
            className="text-sm font-semibold text-burgundy-600 underline underline-offset-2"
          >
            {he ? 'איפוס כל ההתאמות' : 'Reset all'}
          </button>
          <Link href={`/${locale}/accessibility`} onClick={onClose} className="text-sm font-semibold text-navy-700 underline underline-offset-2">
            {he ? 'הצהרת נגישות' : 'Accessibility statement'}
          </Link>
        </div>
      </div>
    </div>
  )
}
