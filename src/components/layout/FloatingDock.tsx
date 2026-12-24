'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useA11ySettings } from './AccessibilityPanel'

/**
 * A small floating button, docked to the bottom corner of the home page only, that opens the smart
 * assistant on a page of its own (/{locale}/assistant). It does not appear on any other page: not on the
 * matchmakers' dashboard, not in the personal area. A donations button may join it later.
 * Saved accessibility preferences are applied here on every page (via useA11ySettings), so the hook runs
 * on all pages even though the button does not.
 */
export function FloatingDock({ locale }: { locale: string }) {
  const he = locale === 'he'
  const pathname = usePathname()
  useA11ySettings() // applies saved accessibility preferences on every page load

  // The home page is exactly "/he" or "/en" (with or without a trailing slash).
  const onHome = /^\/(he|en)\/?$/.test(pathname ?? '')
  if (!onHome) return null

  const assistantLabel = he ? 'העוזר החכם של בונים עולמות' : 'Bonim Olamot smart assistant'

  return (
    <div className="a11y-dock fixed z-40 bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))] end-[calc(1rem+max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px)))] pointer-events-none">
      <Link
        href={`/${locale}/assistant`}
        aria-label={assistantLabel}
        title={assistantLabel}
        className="pointer-events-auto group relative w-12 h-12 rounded-full text-white bg-burgundy-500 hover:bg-burgundy-600
          flex items-center justify-center transition-transform duration-200
          hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-navy-300"
      >
        {/* speech bubble with a sparkle = "smart" chat */}
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 3C6.9 3 2.8 6.6 2.8 11c0 2.3 1.1 4.4 2.9 5.8-.1 1.2-.6 2.4-1.5 3.4-.2.3 0 .8.4.8 1.9 0 3.5-.7 4.7-1.6.9.2 1.7.3 2.7.3 5.1 0 9.2-3.6 9.2-8S17.1 3 12 3z" />
          <path className="text-burgundy-500 group-hover:text-burgundy-600" fill="currentColor" d="M12 6.8l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
        </svg>
      </Link>
    </div>
  )
}
