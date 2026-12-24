'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { VipBadge } from '@/components/ui/VipBadge'
import { PACKAGES } from '@/constants/packages'

interface Req {
  userId: string
  level: number
  current: number
  name: string
  profileId: string | null
  at: string
}

/**
 * Administrator only: the packages candidates picked (before registering, or later in their own area) and
 * that wait for approval. Approving gives the profile the package, and with it the VIP label. Nothing is
 * shown when there are no requests.
 */
export function PackageRequests({ locale, isAdmin }: { locale: string; isAdmin: boolean }) {
  const [list, setList] = useState<Req[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const he = locale === 'he'

  const auth = useCallback(async () => {
    const { data } = await createClient().auth.getSession()
    return { Authorization: `Bearer ${data.session?.access_token ?? ''}` }
  }, [])

  useEffect(() => {
    if (!isAdmin) return
    ;(async () => {
      try {
        const res = await fetch('/api/admin/package-requests', { headers: await auth() })
        if (res.ok) setList((await res.json()).requests ?? [])
      } catch { /* the requests simply do not show */ }
    })()
  }, [isAdmin, auth])

  const act = async (r: Req, action: 'approve' | 'dismiss') => {
    setBusy(r.userId)
    setError('')
    try {
      const res = await fetch('/api/admin/package-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await auth()) },
        body: JSON.stringify({ userId: r.userId, action }),
      })
      if (res.ok) {
        setList((prev) => prev.filter((x) => x.userId !== r.userId))
        // The label and the order of the list change when a package is approved.
        if (action === 'approve') window.location.reload()
      } else {
        setError((await res.json().catch(() => ({}))).message ?? 'הפעולה נכשלה.')
      }
    } catch {
      setError('הפעולה נכשלה. נסו שוב.')
    } finally {
      setBusy(null)
    }
  }

  if (!isAdmin || list.length === 0) return null

  return (
    <div className="rounded-2xl bg-white p-6 flex flex-col gap-3 border-s-4 border-forest-500">
      <div>
        <h2 className="text-xl font-bold text-forest-800">{he ? `בקשות לחבילה (${list.length})` : `Package requests (${list.length})`}</h2>
        <p className="text-sm text-forest-500 mt-1">
          {he
            ? 'מועמדים שבחרו חבילה בתשלום. מאשרים אחרי שהתשלום הוסדר איתם (אין עדיין תשלום באתר), והחבילה והתווית VIP נכנסות לתוקף.'
            : 'Candidates who picked a paid package. Approve once the payment is arranged with them (there is no online payment yet).'}
        </p>
      </div>
      <ul className="flex flex-col gap-2">
        {list.map((r) => (
          <li key={r.userId} className="rounded-2xl border border-forest-100 px-4 py-3 text-sm flex items-center justify-between gap-3 flex-wrap">
            <span className="font-semibold text-forest-800">
              {r.name || (he ? 'מועמד או מועמדת' : 'Candidate')}
              <span className="font-normal text-forest-400"> · {he ? 'ביקש/ה' : 'asked for'} </span>
              <span className="font-bold">{PACKAGES.find((p) => p.level === r.level)?.nameHe}</span>
              <VipBadge level={r.level} he={he} className="ms-2" />
              {!r.profileId && <span className="font-normal text-amber-700"> · {he ? 'עוד לא השלימ/ה את השאלון' : 'questionnaire not finished'}</span>}
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {r.profileId && (
                <Link
                  href={`/${locale}/matchmaker/profiles/${r.profileId}`}
                  className="h-10 px-4 rounded-lg border border-forest-200 text-forest-700 hover:bg-forest-50 text-xs font-bold inline-flex items-center shadow-sm"
                >
                  {he ? 'לפרופיל' : 'Open'}
                </Link>
              )}
              <button
                type="button"
                disabled={busy === r.userId || !r.profileId}
                onClick={() => act(r, 'approve')}
                className="h-10 px-4 rounded-lg bg-forest-500 hover:bg-forest-600 text-white text-xs font-bold disabled:opacity-40"
              >
                {he ? 'אישור החבילה' : 'Approve'}
              </button>
              <button
                type="button"
                disabled={busy === r.userId}
                onClick={() => act(r, 'dismiss')}
                className="h-10 px-4 rounded-lg border border-forest-200 text-forest-600 hover:bg-forest-50 text-xs font-bold disabled:opacity-50 shadow-sm"
              >
                {he ? 'ביטול הבקשה' : 'Dismiss'}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {error && <p className="text-xs text-red-600" role="alert">{error}</p>}
    </div>
  )
}
