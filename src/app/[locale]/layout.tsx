import type { Metadata, Viewport } from 'next'
import '../globals.css'
import { Secular_One, Assistant, IBM_Plex_Mono } from 'next/font/google'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { FloatingDock } from '@/components/layout/FloatingDock'

const display = Secular_One({ subsets: ['hebrew', 'latin'], weight: '400', variable: '--font-display', display: 'swap' })
const body = Assistant({ subsets: ['hebrew', 'latin'], variable: '--font-body', display: 'swap' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' })

export const metadata: Metadata = {
  title: 'בונים עולמות – שידוכים',
  description: 'אתר שידוכים לקהילה החרדית',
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
    <html lang={locale} dir={dir} className={`${display.variable} ${body.variable} ${mono.variable}`}>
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
