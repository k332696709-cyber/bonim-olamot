import { pageTitle } from '@/lib/seo'
import Link from 'next/link'
import { PHONE_NUMBER, WHATSAPP_NUMBER } from '@/constants/contact'
import { DONATION_PURPOSE_EN, DONATION_PURPOSE_HE } from '@/constants/packages'

// TODO(owner): do not add claims about a legal entity (עמותה / מלכ"ר), tax-deductible receipts (סעיף 46), annual
// reports or specific uses of funds until the owner and the advisor approve exact wording.
export const generateMetadata = pageTitle("תרומות", "Donations", "אפשרויות לתמוך בפעילות ובליווי.", "Ways to support the activity and guidance.")

export default function DonationsPage({ params: { locale } }: { params: { locale: string } }) {
  const isHe = locale === 'he'

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-sand" dir={isHe ? 'rtl' : 'ltr'}>

      {/* Hero */}
      <div className="hero-forest text-white text-center px-4 py-16 sm:py-20">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold mb-3">
          {isHe ? 'תרומה לבונים עולמות' : 'Donate to Bonim Olamot'}
        </h1>
        <p className="text-forest-200 text-base sm:text-lg max-w-xl mx-auto">
          {isHe
            ? 'תודה על הרצון לתמוך בפעילות ובליווי.'
            : 'Thank you for wanting to support the activity and the guidance.'}
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

          {/* Left — causes */}
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-xl font-bold text-forest-700 font-serif mb-1">
                {isHe ? 'למה מיועדת התרומה' : 'What a donation is for'}
              </h2>
              <p className="text-sm text-gray-500">
                {isHe ? DONATION_PURPOSE_HE : DONATION_PURPOSE_EN}
              </p>
            </div>

          </div>

          {/* Right — online donations are not open yet: no card details are collected on this site */}
          <div className="bg-white rounded-2xl border border-gray-200 px-6 sm:px-8 py-8 text-center">
            <h2 className="text-lg font-bold text-gray-800 mb-3">
              {isHe ? 'תרומה אונליין תיפתח בקרוב' : 'Online donations open soon'}
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              {isHe
                ? 'כרגע אי אפשר לתרום דרך האתר, ואנחנו לא אוספים כאן פרטי כרטיס אשראי. לתרומה או לשאלה אפשר לפנות אלינו ישירות:'
                : 'You cannot donate through the site yet, and we do not collect card details here. To donate or ask a question, contact us directly:'}
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-md bg-forest-500 text-white text-sm font-semibold px-6 py-3 hover:bg-forest-600 transition-colors"
              >
                {isHe ? 'וואטסאפ' : 'WhatsApp'}
              </a>
              <a
                href={`tel:${PHONE_NUMBER.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center justify-center rounded-md border-2 border-forest-800 text-forest-800 text-sm font-semibold px-6 py-3 hover:bg-forest-50 transition-colors"
                dir="ltr"
              >
                {PHONE_NUMBER}
              </a>
            </div>
            <p className="mt-4 text-xs">
              <Link href={`/${locale}/contact`} className="text-forest-500 underline underline-offset-2">
                {isHe ? 'לדף צור קשר' : 'Go to the contact page'}
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Back link */}
      <div className="text-center pb-10">
        <Link href={`/${locale}`} className="text-sm text-gray-400 hover:text-forest-500 transition-colors">
          {isHe ? '← חזרה לדף הבית' : '← Back to home'}
        </Link>
      </div>
    </div>
  )
}
