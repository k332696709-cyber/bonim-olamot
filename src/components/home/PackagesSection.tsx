'use client'

import { useState } from 'react'
import Link from 'next/link'
import { VipBadge } from '@/components/ui/VipBadge'
import { Reveal } from '@/components/home/Reveal'
import { cn } from '@/lib/utils'
import {
  PACKAGES, PACKAGE_PERIOD_MONTHS, PAYMENT_NOT_CONNECTED_EN, PAYMENT_NOT_CONNECTED_HE, EXTRA_MENTOR_MEETING_PRICE,
  packagePriceLines, type PackageLevel,
} from '@/constants/packages'

// The same soft colour fields as the package cards inside registration.
const TONES = [
  { card: 'bg-white text-navy-800 border-2 border-navy-100', num: 'text-navy-200', button: 'border-navy-800 text-navy-800 hover:bg-navy-800 hover:text-white' },
  { card: 'panel-dark text-white', num: 'text-burgundy-300', button: 'border-white text-white hover:bg-white hover:text-navy-800' },
  { card: 'bg-burgundy-500 text-white', num: 'text-burgundy-100', button: 'border-white text-white hover:bg-white hover:text-burgundy-500' },
  { card: 'bg-amber-50 text-navy-800 border-2 border-amber-300', num: 'text-amber-400', button: 'border-navy-800 text-navy-800 hover:bg-navy-800 hover:text-white' },
]

/**
 * The four packages as short cards on the home page: name, price, duration and three or four lines. Pressing a card
 * asks who the registration is for (a man or a woman) and then opens the registration with that package already
 * picked. Names, prices and lines come from the same source as the packages inside the registration.
 */
export function PackagesSection({ locale }: { locale: string }) {
  const he = locale === 'he'
  const [open, setOpen] = useState<PackageLevel | null>(null)

  return (
    <section id="packages" className="bg-white px-4 py-20 sm:py-28 scroll-mt-20" dir={he ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 sm:mb-14 max-w-3xl">
          <p className="font-mono text-xs tracking-widest text-burgundy-500 mb-4">{he ? 'החבילות' : 'PACKAGES'}</p>
          <h2 className="text-4xl sm:text-6xl leading-none text-navy-800">{he ? 'ארבע חבילות. בוחרים אחת.' : 'Four packages. Pick one.'}</h2>
          <p className="mt-4 text-lg text-navy-500">
            {he
              ? 'ההרשמה חינם. מי שרוצה ליווי אישי מוסיף חבילה, ולוחצים על חבילה כדי להתחיל בהרשמה איתה.'
              : 'Registration is free. Add a package for personal guidance, and press one to start registering with it.'}
          </p>
        </div>

        <Reveal className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {PACKAGES.map((pkg, i) => {
            const tone = TONES[i]
            const price = packagePriceLines(pkg, he)
            const name = (he ? pkg.nameHe : pkg.nameEn).split(' · ')[1] ?? (he ? pkg.nameHe : pkg.nameEn)
            const lines = he ? pkg.shortHe : pkg.shortEn
            const isOpen = open === pkg.level
            return (
              <article key={pkg.level} className={cn('rounded-[2rem] p-6 flex flex-col gap-4', tone.card)}>
                <div className="flex items-start justify-between gap-3">
                  <p className={cn('font-display text-6xl leading-none', tone.num)} dir="ltr" aria-hidden="true">{pkg.level}</p>
                  <VipBadge level={pkg.level} he={he} />
                </div>

                <div>
                  <h3 className="text-2xl leading-tight">
                    <span className="sr-only">{he ? `חבילה ${pkg.level}: ` : `Package ${pkg.level}: `}</span>
                    {name}
                  </h3>
                  <p className="mt-3 font-display text-3xl">{price.main}</p>
                  <p className="mt-1 text-xs leading-snug opacity-80">
                    {pkg.level === 1
                      ? price.sub
                      : he
                        ? `חד-פעמי ל-${PACKAGE_PERIOD_MONTHS} חודשים, או ${pkg.price.monthly} ₪ לחודש`
                        : `One-time for ${PACKAGE_PERIOD_MONTHS} months, or ${pkg.price.monthly} ₪ a month`}
                  </p>
                </div>

                {pkg.level > 1 && (
                  <p className="text-xs font-semibold opacity-90">
                    {pkg.level >= 3
                      ? (he ? 'כל מה שבחבילות הקודמות, ובנוסף:' : 'Everything in the previous packages, plus:')
                      : (he ? 'כל מה שבחבילה 1, ובנוסף:' : 'Everything in package 1, plus:')}
                  </p>
                )}
                <ul className="flex flex-col flex-1">
                  {lines.map((l) => (
                    <li key={l} className="flex items-start gap-2.5 py-2 border-t border-current/20 text-sm leading-snug">
                      <span className="font-mono opacity-70" aria-hidden="true">+</span>
                      {l}
                    </li>
                  ))}
                </ul>

                {!isOpen ? (
                  <button
                    type="button" onClick={() => setOpen(pkg.level)} aria-expanded={false}
                    className={cn('h-12 rounded-full border-2 font-display text-base transition-colors', tone.button)}
                  >
                    {he ? 'בחירה בחבילה' : 'Choose this package'}
                  </button>
                ) : (
                  <div className="flex flex-col gap-2">
                    <p className="text-sm font-semibold">{he ? 'ההרשמה היא ל...' : 'Registering as...'}</p>
                    <div className="flex gap-2">
                      <Link
                        href={`/${locale}/register/male?package=${pkg.level}`}
                        className={cn('flex-1 h-12 rounded-full border-2 font-display text-base inline-flex items-center justify-center transition-colors', tone.button)}
                      >
                        {he ? 'מיועד' : 'A man'}
                      </Link>
                      <Link
                        href={`/${locale}/register/female?package=${pkg.level}`}
                        className={cn('flex-1 h-12 rounded-full border-2 font-display text-base inline-flex items-center justify-center transition-colors', tone.button)}
                      >
                        {he ? 'מיועדת' : 'A woman'}
                      </Link>
                    </div>
                    <button type="button" onClick={() => setOpen(null)} className="text-xs underline opacity-80 self-start">{he ? 'ביטול' : 'Cancel'}</button>
                  </div>
                )}
              </article>
            )
          })}
        </Reveal>

        <p className="mt-6 text-sm text-navy-500 max-w-3xl">
          {he
            ? `פגישת מנטור נוספת מעבר לחבילה: ${EXTRA_MENTOR_MEETING_PRICE} ₪. `
            : `An extra mentor meeting beyond the package: ${EXTRA_MENTOR_MEETING_PRICE} ₪. `}
          {he ? PAYMENT_NOT_CONNECTED_HE : PAYMENT_NOT_CONNECTED_EN}
        </p>
      </div>
    </section>
  )
}
