import Link from 'next/link'
import { PHONE_NUMBER, WHATSAPP_NUMBER } from '@/constants/contact'
import { PAYMENT_PURPOSE_EN, PAYMENT_PURPOSE_HE } from '@/constants/packages'

export default function DonationsPage({ params: { locale } }: { params: { locale: string } }) {
  const isHe = locale === 'he'

  const causes = [
    {
      icon: '',
      title: isHe ? 'סיוע לחתן וכלה' : 'Support for Chatan & Kallah',
      desc: isHe ? 'עזרה לזוגות מתחתנים במצב כלכלי קשה' : 'Help for couples getting married in financial difficulty',
    },
    {
      icon: '',
      title: isHe ? 'פעילות הקהילה' : 'Community Activities',
      desc: isHe ? 'מימון אירועי שידוכים וכנסי הכרות' : 'Funding matchmaking events and introduction conferences',
    },
    {
      icon: '',
      title: isHe ? 'הכשרת שדכנים' : 'Matchmaker Training',
      desc: isHe ? 'הכשרה מקצועית לשדכנים חדשים' : 'Professional training for new matchmakers',
    },
    {
      icon: '',
      title: isHe ? 'ייעוץ זוגי' : 'Couples Counseling',
      desc: isHe ? 'מימון ייעוץ לזוגות זקוקים' : 'Funding counseling for couples in need',
    },
  ]

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-sand" dir={isHe ? 'rtl' : 'ltr'}>

      {/* Hero */}
      <div className="hero-burgundy text-white text-center px-4 py-16 sm:py-20">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold mb-3">
          {isHe ? 'תרומה לארגון בונים עולמות' : 'Donate to Bonim Olamot'}
        </h1>
        <p className="text-burgundy-200 text-base sm:text-lg max-w-xl mx-auto">
          {isHe
            ? 'כל תרומה עוזרת לנו לבנות עולמות חדשים ולשמח לבבות'
            : 'Every donation helps us build new worlds and bring joy to hearts'}
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

          {/* Left — causes */}
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-xl font-bold text-navy-700 font-serif mb-1">
                {isHe ? 'לאן הולכת תרומתך?' : 'Where does your donation go?'}
              </h2>
              <p className="text-sm text-gray-500">
                {isHe ? PAYMENT_PURPOSE_HE : PAYMENT_PURPOSE_EN}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {causes.map((c) => (
                <div key={c.title} className="bg-white rounded-2xl border border-gray-100 px-5 py-4 flex gap-3 items-start">
                  <div>
                    <p className="text-sm font-semibold text-navy-700">{c.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{c.desc}</p>
                  </div>
                </div>
              ))}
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
                className="inline-flex items-center justify-center rounded-full bg-burgundy-500 text-white text-sm font-semibold px-6 py-3 hover:bg-burgundy-600 transition-colors"
              >
                {isHe ? 'וואטסאפ' : 'WhatsApp'}
              </a>
              <a
                href={`tel:${PHONE_NUMBER.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center justify-center rounded-full border-2 border-navy-800 text-navy-800 text-sm font-semibold px-6 py-3 hover:bg-navy-50 transition-colors"
                dir="ltr"
              >
                {PHONE_NUMBER}
              </a>
            </div>
            <p className="mt-4 text-xs">
              <Link href={`/${locale}/contact`} className="text-navy-500 underline underline-offset-2">
                {isHe ? 'לדף צור קשר' : 'Go to the contact page'}
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Back link */}
      <div className="text-center pb-10">
        <Link href={`/${locale}`} className="text-sm text-gray-400 hover:text-navy-500 transition-colors">
          {isHe ? '← חזרה לדף הבית' : '← Back to home'}
        </Link>
      </div>
    </div>
  )
}
