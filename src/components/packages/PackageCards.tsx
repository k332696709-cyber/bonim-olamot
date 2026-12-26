'use client'

import { cn } from '@/lib/utils'
import { VipBadge } from '@/components/ui/VipBadge'
import {
  PACKAGES, packagePriceParts, PAYMENT_NOT_CONNECTED_EN, PAYMENT_NOT_CONNECTED_HE, PAYMENT_PURPOSE_EN, PAYMENT_PURPOSE_HE,
  SERVICE_LIMITS_EN, SERVICE_LIMITS_HE, SERVICE_PROMISE_EN, SERVICE_PROMISE_HE, PACKAGE_PERIOD_MONTHS, type PackageLevel,
} from '@/constants/packages'

// One soft colour field per package: white, deep forest green, amber-brown, and a light gold for the Diamond package.
const TONES = [
  { row: 'bg-white text-forest-800',                              sel: 'bg-forest-800 text-white border-forest-800', num: 'text-forest-200' },
  { row: 'panel-dark text-white',                               sel: 'bg-white text-forest-800 border-white',    num: 'text-ember-400' },
  { row: 'bg-ember-700 text-white',                            sel: 'bg-white text-ember-700 border-white',  num: 'text-ember-200' },
  { row: 'bg-amber-50 text-forest-800 border-2 border-amber-300', sel: 'bg-forest-800 text-white border-forest-800', num: 'text-amber-400' },
]

/**
 * The four packages as rounded colour fields, one under the other: a big number, the name, what it adds,
 * the price and a button. Each package includes the ones before it, so a row lists only what it adds
 * (package 2 says "everything in package 1", packages 3 and 4 say "everything in the previous packages").
 * Used before registering (pick one) and in the personal area (see yours, ask for a higher one).
 *  - selected: the row that is chosen right now.
 *  - current: the package the candidate already has; it and the lower ones are marked as included.
 *  - requested: a higher package the candidate asked for and is waiting for approval.
 */
export function PackageCards({
  he = true, selected = null, current, requested = null, onSelect, busy = false,
}: {
  he?: boolean
  selected?: number | null
  current?: number
  requested?: number | null
  onSelect?: (level: PackageLevel) => void
  busy?: boolean
}) {
  return (
    <div className="flex flex-col gap-4" dir={he ? 'rtl' : 'ltr'}>
      {PACKAGES.map((pkg, i) => {
        const tone = TONES[i]
        const prev = i > 0 ? PACKAGES[i - 1] : null
        const isSelected = selected === pkg.level
        const isCurrent = current === pkg.level
        const included = current !== undefined && pkg.level < current
        const isRequested = requested === pkg.level
        const canPick = !!onSelect && !isCurrent && !included
        const price = packagePriceParts(pkg, he)
        const name = (he ? pkg.nameHe : pkg.nameEn).split(' · ')[1] ?? (he ? pkg.nameHe : pkg.nameEn)
        return (
          <article
            key={pkg.level}
            className={cn(
              'rounded-3xl px-5 sm:px-8 py-7 grid gap-x-8 gap-y-4 md:grid-cols-[5rem_1fr_15rem] items-start',
              tone.row,
              (isSelected || isRequested) && 'ring-4 ring-offset-4 ring-offset-sand ring-ember-400',
              included && 'opacity-70',
            )}
          >
            <p className={cn('font-display text-7xl md:text-8xl leading-none', tone.num)} dir="ltr" aria-hidden="true">{pkg.level}</p>

            <div>
              <h3 className="text-3xl leading-none flex flex-wrap items-center gap-3">
                <span className="sr-only">{he ? `חבילה ${pkg.level}: ` : `Package ${pkg.level}: `}</span>
                {name}
                <VipBadge level={pkg.level} he={he} />
              </h3>
              <p className="mt-2 opacity-80">{he ? pkg.taglineHe : pkg.taglineEn}</p>

              {prev && (
                <p className="mt-5 text-sm font-semibold opacity-90">
                  {pkg.level >= 3
                    ? (he ? 'כל מה שיש בחבילות הקודמות, ובנוסף:' : 'Everything in the previous packages, plus:')
                    : (he ? `כל מה שיש ב${prev.nameHe.split(' · ')[0]}, ובנוסף:` : `Everything in ${prev.nameEn.split(' · ')[0]}, plus:`)}
                </p>
              )}
              <ul className={cn('max-w-2xl', prev ? 'mt-2' : 'mt-5')}>
                {(he ? pkg.addsHe : pkg.addsEn).map((f) => (
                  <li key={f} className="flex items-start gap-3 py-2 border-t border-current/20 leading-snug">
                    <span className="font-mono opacity-70" aria-hidden="true">+</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex md:flex-col items-center md:items-stretch justify-between gap-3">
              <div>
                {price.free ? (
                  <>
                    <p className="font-display text-3xl">{price.free.main}</p>
                    <p className="mt-1 text-xs leading-snug opacity-80">{price.free.sub}</p>
                  </>
                ) : (
                  <>
                    {/* The monthly price is the headline; the half-year commitment stays right next to it, small but readable. */}
                    <p className="flex flex-wrap items-baseline gap-x-2 leading-none">
                      <span className="font-display text-4xl tabular-nums">{price.monthly}</span>
                      <span className="text-base font-semibold">{price.unit}</span>
                    </p>
                    <p className="mt-1.5 text-sm font-semibold leading-snug">{price.commitment}</p>
                    <p className="mt-2 text-sm leading-snug opacity-90">{price.oneTime}</p>
                  </>
                )}
              </div>
              {(onSelect || current !== undefined) && (
                isCurrent ? (
                  <p className="rounded-md border-2 border-current text-sm font-display text-center px-4 py-2.5">{he ? 'החבילה שלך' : 'Your package'}</p>
                ) : included ? (
                  <p className="rounded-md border-2 border-current/50 text-sm text-center px-4 py-2.5 opacity-80">{he ? 'כלולה בחבילה שלך' : 'Included in yours'}</p>
                ) : (
                  <button
                    type="button"
                    disabled={!canPick || busy}
                    onClick={() => onSelect?.(pkg.level)}
                    aria-pressed={isSelected || isRequested}
                    className={cn(
                      'h-12 px-6 rounded-lg border-2 font-display text-base transition-colors disabled:opacity-60 shadow-sm',
                      isSelected || isRequested ? tone.sel : 'border-current hover:opacity-70',
                    )}
                  >
                    {isRequested
                      ? (he ? 'ביקשת את החבילה הזו' : 'Requested')
                      : isSelected
                        ? (he ? 'נבחרה ✓' : 'Selected ✓')
                        : (he ? 'בחירה' : 'Choose')}
                  </button>
                )
              )}
            </div>
          </article>
        )
      })}

      <aside className="rounded-3xl bg-white text-forest-800 px-5 sm:px-8 py-6 text-sm leading-relaxed">
        <p className="font-display text-lg">{he ? `איך זה עובד, בכל החבילות (${PACKAGE_PERIOD_MONTHS} חודשים)` : `How it works, in every package (${PACKAGE_PERIOD_MONTHS} months)`}</p>
        <ul className="mt-2 list-disc ps-5">
          {(he ? SERVICE_LIMITS_HE : SERVICE_LIMITS_EN).map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p className="mt-3">{he ? SERVICE_PROMISE_HE : SERVICE_PROMISE_EN}</p>
        <p className="mt-3">{he ? PAYMENT_PURPOSE_HE : PAYMENT_PURPOSE_EN}</p>
        <p className="mt-3 font-semibold">{he ? PAYMENT_NOT_CONNECTED_HE : PAYMENT_NOT_CONNECTED_EN}</p>
      </aside>
    </div>
  )
}
