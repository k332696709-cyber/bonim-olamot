import { pageTitle } from '@/lib/seo'
import { PageHero } from '@/components/layout/PageHero'
import { FemaleRegistrationForm } from '@/components/forms/FemaleRegistrationForm'

export const generateMetadata = pageTitle("הרשמה למיועדת", "Registration for women", "הרשמה וכרטיס חינם, ובחירת חבילה.", "Free registration and card, and a choice of package.")

export default function Page({ params: { locale } }: { params: { locale: string } }) {
  return (
    <div>
      <PageHero
        badge="הרשמה"
        chips={['עד 5 תמונות', 'שאלון אחד', 'העוזר החכם', 'ליווי לפי החבילה']}
        title={"שאלון הכרות 'בונים עולמות' מיועדות"}
        subtitle="ממלאים פעם אחת, והשדכנים והעוזר החכם עושים את השאר."
      />
      <div className="max-w-2xl mx-auto px-4 pt-10 relative">
        <FemaleRegistrationForm locale={locale} />
      </div>
    </div>
  )
}
