import { pageTitle } from '@/lib/seo'
import { PageHero } from '@/components/layout/PageHero'
import { SmartMatchClient } from '@/components/smart-match/SmartMatchClient'

export const generateMetadata = pageTitle("העוזר החכם: הצעות מותאמות", "Smart assistant: matched suggestions", "הצעות מדורגות לפי הקריטריונים שלכם, לאחר השלמת השאלון.", "Suggestions ranked by your criteria, after completing the questionnaire.")

export default function SmartMatchPage({ params: { locale } }: { params: { locale: string } }) {
  const isHe = locale === 'he'
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-sand" dir={isHe ? 'rtl' : 'ltr'}>
      <PageHero
        badge={isHe ? 'העוזר החכם · מבוסס בינה מלאכותית' : 'Smart assistant · AI-based'}
        title={
          <>
            <span className="block text-3xl sm:text-5xl font-light">{isHe ? 'ההצעות מגיעות אליך,' : 'Suggestions come to you,'}</span>
            <span className="block text-4xl sm:text-6xl font-bold text-burgundy-300">{isHe ? 'חכם ובנחת.' : 'smart and calm.'}</span>
          </>
        }
        subtitle={isHe
          ? 'המערכת מדרגת הצעות לפי הקריטריונים שלך (הערכה, לא הבטחה), והעוזר החכם עוזר לדייק אותן. כשיש עניין הדדי, שדכן או שדכנית נכנסים לתמונה.'
          : 'The system ranks suggestions by your criteria (an estimate, not a promise) and the smart assistant helps refine them. When interest is mutual, a matchmaker steps in.'}
        chips={isHe ? ['לדוגמה: דירוג התאמה', 'לדוגמה: עניין הדדי', 'בלי טלפון ומייל באתר', 'לדוגמה: הצעה חדשה'] : ['Example: match rank', 'Example: mutual interest', 'No phone or email on the site', 'Example: new suggestion']}
        className="mb-10"
      />
      <SmartMatchClient locale={locale} />
    </div>
  )
}
