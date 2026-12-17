import type { Metadata } from 'next'
import '../globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { FloatingDock } from '@/components/layout/FloatingDock'

export const metadata: Metadata = {
  title: 'בונים עולמות – שידוכים',
  description: 'אתר שידוכים לקהילה החרדית',
}

export default function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode
  params: { locale: string }
}) {
  const dir = locale === 'he' ? 'rtl' : 'ltr'
  return (
    <html lang={locale} dir={dir}>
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
