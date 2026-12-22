import { pageTitle } from '@/lib/seo'
import { PageHero } from '@/components/layout/PageHero'
import { EngagementForm } from '@/components/engagements/EngagementForm'

export const generateMetadata = pageTitle("עדכון מודעת מאורסים", "Announce an engagement", "טופס לעדכון מודעת מאורסים, בכפוף לבדיקה ואישור.", "A form to announce an engagement, subject to checking and approval.")

export default function NewEngagementPage({ params: { locale } }: { params: { locale: string } }) {
  const he = locale === 'he'
  return (
    <div dir={he ? 'rtl' : 'ltr'}>
      <PageHero
        title={he ? 'לעדכון מודעת מאורסים' : 'Announce an engagement'}
        subtitle={he ? 'ממלאים את הפרטים ומאשרים שבני הזוג מסכימים. אנחנו בודקים איתם, ורק אחרי אישור מנהל האתר המודעה תופיע.' : 'Fill in the details and confirm that the couple agrees. We check with them, and the announcement appears only after the administrator approves it.'}
      />
      <div className="max-w-2xl mx-auto px-4 py-10 pb-20">
        <EngagementForm locale={locale} />
      </div>
    </div>
  )
}
