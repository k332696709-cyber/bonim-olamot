'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { VipBadge } from '@/components/ui/VipBadge'
import { PackageCards } from '@/components/packages/PackageCards'
import { PACKAGES, type PackageLevel } from '@/constants/packages'

/**
 * The candidate's package, at the top of their personal area: which package they are on, a request they
 * made that is waiting for approval (for example the one they picked before registering), and the four
 * packages to ask for a higher one. Nothing here charges anything: the price is still under construction,
 * and the administrator approves a paid package once it is arranged.
 */
export function MyPackage({ he }: { he: boolean }) {
  const [info, setInfo] = useState<{ current: number; requested: number | null } | null>(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const auth = useCallback(async () => {
    const { data } = await createClient().auth.getSession()
    return { Authorization: `Bearer ${data.session?.access_token ?? ''}` }
  }, [])

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/candidate/package', { headers: await auth() })
        if (res.ok) setInfo(await res.json())
      } catch { /* the box simply does not show */ }
    })()
  }, [auth])

  const ask = async (level: PackageLevel) => {
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/candidate/package', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await auth()) },
        body: JSON.stringify({ level }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) setInfo((prev) => (prev ? { ...prev, requested: data.requested ?? null } : prev))
      else setError(data?.message ?? (he ? 'הפעולה נכשלה.' : 'Something went wrong.'))
    } catch {
      setError(he ? 'הפעולה נכשלה. נסו שוב.' : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  if (!info) return null
  const current = PACKAGES.find((p) => p.level === info.current) ?? PACKAGES[0]
  const requested = info.requested ? PACKAGES.find((p) => p.level === info.requested) : null
  const top = info.current >= 4

  return (
    <div className="rounded-[32px] bg-white shadow-card p-6 sm:p-8 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <p className="text-xs font-semibold tracking-widest text-burgundy-500">{he ? 'החבילה שלי' : 'MY PACKAGE'}</p>
          <h2 className="text-xl font-bold text-navy-800 mt-0.5">
            {he ? current.nameHe : current.nameEn}
            <VipBadge level={info.current} he={he} className="ms-2" />
          </h2>
        </div>
        {!top && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="h-11 px-6 rounded-full bg-navy-800 hover:bg-navy-700 text-white text-sm font-semibold"
          >
            {open ? (he ? 'סגירה' : 'Close') : (he ? 'צפייה בחבילות ושדרוג' : 'See packages and upgrade')}
          </button>
        )}
      </div>

      {requested && (
        <p className="rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm px-4 py-3" role="status">
          {he
            ? `ביקשתם את ${requested.nameHe}. המחירים עדיין בבנייה: נחזור אליכם עם המחיר ופרטי התשלום, והחבילה תתחיל אחרי האישור.`
            : `You asked for ${requested.nameEn}. Prices are still under construction: we will get back to you with the price and payment details, and the package starts once approved.`}
        </p>
      )}

      {open && !top && (
        <div className="flex flex-col gap-3">
          <PackageCards he={he} current={info.current} requested={info.requested} onSelect={ask} busy={busy} />
          {info.requested && (
            <button
              type="button"
              disabled={busy}
              onClick={() => ask(1)}
              className="self-center text-sm font-semibold text-burgundy-500 hover:text-burgundy-600 disabled:opacity-50"
            >
              {he ? 'ביטול הבקשה לחבילה' : 'Cancel the request'}
            </button>
          )}
          {error && <p className="text-sm text-red-600 text-center" role="alert">{error}</p>}
        </div>
      )}
    </div>
  )
}
