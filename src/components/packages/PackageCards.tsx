'use client'

import { cn } from '@/lib/utils'
import { VipBadge } from '@/components/ui/VipBadge'
import { PACKAGES, PRICE_PENDING_EN, PRICE_PENDING_HE, type PackageLevel } from '@/constants/packages'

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

/**
 * The four packages as cards. Each package includes everything in the one before it, so a card lists only
 * what it adds. Used before registering (pick one) and in the personal area (see yours, ask for a higher one).
 *  - selected: the card that is chosen right now.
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
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" dir={he ? 'rtl' : 'ltr'}>
      {PACKAGES.map((pkg, i) => {
        const prev = i > 0 ? PACKAGES[i - 1] : null
        const isSelected = selected === pkg.level
        const isCurrent = current === pkg.level
        const included = current !== undefined && pkg.level < current
        const isRequested = requested === pkg.level
        const canPick = !!onSelect && !isCurrent && !included
        const price = pkg.level === 1 ? (he ? 'חינם' : 'Free') : he ? PRICE_PENDING_HE : PRICE_PENDING_EN
        return (
          <article
            key={pkg.level}
            className={cn(
              'flex flex-col rounded-[28px] p-5 gap-3 bg-white border-2 transition-colors',
              isSelected || isRequested
                ? 'border-burgundy-500 shadow-luxury ring-2 ring-burgundy-100'
                : pkg.level === 4 ? 'border-amber-300' : 'border-navy-100',
              included && 'opacity-70',
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-navy-800">{he ? pkg.nameHe : pkg.nameEn}</h3>
                <p className="text-xs text-navy-500 mt-0.5">{he ? pkg.taglineHe : pkg.taglineEn}</p>
              </div>
              <VipBadge level={pkg.level} he={he} />
            </div>
            <p className="text-2xl font-serif font-bold text-navy-700">{price}</p>

            {prev && (
              <p className="text-xs font-bold text-burgundy-600 bg-burgundy-50 rounded-xl px-3 py-2">
                {pkg.level >= 3
                  ? (he ? 'כל מה שיש בחבילות הקודמות, ובנוסף:' : 'Everything in the previous packages, plus:')
                  : (he ? `כל מה שיש ב${prev.nameHe.split(' · ')[0]}, ובנוסף:` : `Everything in ${prev.nameEn.split(' · ')[0]}, plus:`)}
              </p>
            )}

            <ul className="flex flex-col gap-2 flex-1">
              {(he ? pkg.addsHe : pkg.addsEn).map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-navy-800">
                  <span className={pkg.level === 1 ? 'text-navy-400' : 'text-burgundy-500'}>
                    {pkg.level === 1 ? <CheckIcon /> : <PlusIcon />}
                  </span>
                  {f}
                </li>
              ))}
            </ul>

            {(onSelect || current !== undefined) && (
              isCurrent ? (
                <p className="rounded-full bg-navy-50 text-navy-700 text-sm font-bold text-center py-2.5">{he ? 'החבילה שלך' : 'Your package'}</p>
              ) : included ? (
                <p className="rounded-full bg-navy-50 text-navy-500 text-sm font-semibold text-center py-2.5">{he ? 'כלולה בחבילה שלך' : 'Included in yours'}</p>
              ) : (
                <button
                  type="button"
                  disabled={!canPick || busy}
                  onClick={() => onSelect?.(pkg.level)}
                  aria-pressed={isSelected || isRequested}
                  className={cn(
                    'h-11 rounded-full text-sm font-bold transition-colors disabled:opacity-60',
                    isSelected || isRequested
                      ? 'bg-burgundy-500 text-white'
                      : 'bg-navy-800 hover:bg-navy-700 text-white',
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
          </article>
        )
      })}
    </div>
  )
}
