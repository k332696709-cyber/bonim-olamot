import { cn } from '@/lib/utils'
import { packageLevel } from '@/constants/packages'

/**
 * The label on a profile that has a paid package: "VIP" for packages 2 and 3, "VIP פלוס" for the diamond
 * package. The free package shows nothing at all. It is visible to matchmakers and to the other side of
 * a proposal.
 */
export function VipBadge({ level, he = true, className }: { level: unknown; he?: boolean; className?: string }) {
  const n = packageLevel(level)
  if (n < 2) return null
  const plus = n === 4
  return (
    <span
      title={plus ? (he ? 'חבילת יהלום' : 'Diamond package') : (he ? 'חבילה בתשלום' : 'Paid package')}
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold leading-5 whitespace-nowrap align-middle',
        plus
          ? 'bg-gradient-to-l from-amber-300 to-yellow-200 text-amber-900 ring-1 ring-amber-400'
          : 'bg-burgundy-50 text-burgundy-600 ring-1 ring-burgundy-200',
        className,
      )}
    >
      <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2l2.9 6.9L22 10l-5.5 4.8L18.2 22 12 18.3 5.8 22l1.7-7.2L2 10l7.1-1.1L12 2z" />
      </svg>
      {plus ? (he ? 'VIP פלוס' : 'VIP Plus') : 'VIP'}
    </span>
  )
}
