import type { Metadata } from 'next'
import Link from 'next/link'
import { AssistantFullPage } from '@/components/home/AssistantFullPage'

export const metadata: Metadata = {
  title: 'העוזר החכם: שאלות על האתר – בונים עולמות',
  description: 'שואלים את העוזר החכם על התהליך והפרטיות, ומקבלים ישר את טופס ההרשמה.',
}

export default function AssistantPage({ params: { locale } }: { params: { locale: string } }) {
  const he = locale === 'he'
  return (
    <div className="relative min-h-[calc(100dvh-4rem)] bg-forest-800 text-sand px-4 py-6 sm:py-10" dir={he ? 'rtl' : 'ltr'}>
      <div className="relative max-w-3xl mx-auto flex flex-col gap-4">
        <Link href={`/${locale}`} className="self-start text-sm text-forest-100 hover:text-white underline-offset-4 hover:underline">
          {he ? '→ חזרה לדף הבית' : '← Back to the home page'}
        </Link>
        <h1 className="sr-only">{he ? 'העוזר החכם של בונים עולמות' : 'Bonim Olamot smart assistant'}</h1>
        <AssistantFullPage locale={locale} />
      </div>
    </div>
  )
}
