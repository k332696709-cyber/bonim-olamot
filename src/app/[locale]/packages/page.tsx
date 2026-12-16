import Link from 'next/link'
import { PACKAGES, PRICE_PENDING_EN, PRICE_PENDING_HE, type PackageLevel } from '@/constants/packages'
import { VipBadge } from '@/components/ui/VipBadge'

export const metadata = { title: 'חבילות | בונים עולמות' }

const CheckIcon = () => (
  <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
  </svg>
)

const PlusIcon = () => (
  <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 5v14M5 12h14" />
  </svg>
)

export default function PackagesPage({ params: { locale } }: { params: { locale: string } }) {
  const he = locale === 'he'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-8" dir={he ? 'rtl' : 'ltr'}>
      <header className="text-center flex flex-col gap-3">
        <h1 className="text-3xl sm:text-5xl font-bold text-navy-800">{he ? 'החבילות שלנו' : 'Our packages'}</h1>
        <p className="text-navy-500 text-base sm:text-lg max-w-2xl mx-auto">
          {he
            ? 'כל חבילה כוללת את כל מה שיש בחבילה שלפניה, ומוסיפה עוד. מתחילים בחינם ומתקדמים לפי מה שמתאים לך.'
            : 'Each package includes everything in the one before it and adds more. Start free and move up as you need.'}
        </p>
        <p className="mx-auto inline-flex items-center gap-2 rounded-full bg-amber-50 text-amber-800 ring-1 ring-amber-200 text-sm font-semibold px-4 py-2">
          {he ? 'האתר והמחירים בבנייה: המחירים ייקבעו בקרוב' : 'The site and prices are under construction: prices will be set soon'}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {PACKAGES.map((pkg, i) => {
          const diamond = pkg.level === 4
          const prev = i > 0 ? PACKAGES[i - 1] : null
          return (
            <article
              key={pkg.level}
              className={
                'flex flex-col rounded-[28px] p-6 gap-4 bg-white shadow-card border-2 ' +
                (diamond ? 'border-amber-300' : pkg.level === 1 ? 'border-navy-100' : 'border-burgundy-100')
              }
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-navy-800">{he ? pkg.nameHe : pkg.nameEn}</h2>
                  <VipBadge level={pkg.level as PackageLevel} he={he} />
                </div>
                <p className="text-sm text-navy-500">{he ? pkg.taglineHe : pkg.taglineEn}</p>
                <p className="text-2xl font-serif font-bold text-navy-700">
                  {pkg.level === 1 ? (he ? 'חינם' : 'Free') : he ? PRICE_PENDING_HE : PRICE_PENDING_EN}
                </p>
              </div>

              {prev && (
                <p className="text-xs font-bold text-burgundy-600 bg-burgundy-50 rounded-xl px-3 py-2">
                  {he ? `כל מה שיש ב${prev.nameHe.split(' · ')[0]}, ובנוסף:` : `Everything in ${prev.nameEn.split(' · ')[0]}, plus:`}
                </p>
              )}

              <ul className="flex flex-col gap-2.5">
                {(he ? pkg.addsHe : pkg.addsEn).map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-navy-800">
                    <span className={pkg.level === 1 ? 'text-navy-400' : 'text-burgundy-500'}>
                      {pkg.level === 1 ? <CheckIcon /> : <PlusIcon />}
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>

      <p className="text-center text-sm text-navy-400">
        {he ? 'רוצים לשמוע עוד או להצטרף לחבילה?' : 'Want to hear more or join a package?'}{' '}
        <Link href={`/${locale}/contact`} className="underline text-navy-600 font-semibold">
          {he ? 'צרו קשר' : 'Contact us'}
        </Link>
      </p>
    </div>
  )
}
