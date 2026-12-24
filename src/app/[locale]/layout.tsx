import type { Metadata, Viewport } from 'next'
import '../globals.css'
import { Secular_One, Assistant, IBM_Plex_Mono, Frank_Ruhl_Libre } from 'next/font/google'
import { SITE_INDEXABLE } from '@/constants/site'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { FloatingDock } from '@/components/layout/FloatingDock'

const display = Secular_One({ subsets: ['hebrew', 'latin'], weight: '400', variable: '--font-display', display: 'swap' })
const body = Assistant({ subsets: ['hebrew', 'latin'], variable: '--font-body', display: 'swap' })
// The big rotating words under the home hero: a classic Hebrew serif, different from the headings and the body text.
const band = Frank_Ruhl_Libre({ subsets: ['hebrew', 'latin'], weight: ['700', '900'], variable: '--font-band', display: 'swap' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' })

export const metadata: Metadata = {
  title: 'בונים עולמות – שידוכים',
  description: 'אתר שידוכים לקהילה החרדית',
  // Before the launch no search engine may list or follow the site (see constants/site.ts).
  robots: SITE_INDEXABLE ? { index: true, follow: true } : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

// viewport-fit=cover lets the page know the phone's safe areas (env(safe-area-inset-*)), used by the floating button.
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode
  params: { locale: string }
}) {
  const dir = locale === 'he' ? 'rtl' : 'ltr'
  return (
    <html lang={locale} dir={dir} className={`${display.variable} ${body.variable} ${mono.variable} ${band.variable}`}>
      <body>
        <a href="#main-content" className="skip-link">
          {locale === 'he' ? 'דלג לתוכן הראשי' : 'Skip to main content'}
        </a>
        <Header locale={locale} />
        <div id="main-content" tabIndex={-1} className="outline-none">{children}</div>
        <Footer locale={locale} />
        <FloatingDock locale={locale} />
      </body>
    </html>
  )
}
