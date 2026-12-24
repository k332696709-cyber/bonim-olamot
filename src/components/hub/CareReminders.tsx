'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { VipBadge } from '@/components/ui/VipBadge'

interface Due {
  profileId: string
  name: string
  firstName: string
  gender: 'male' | 'female'
  package: number
  daysSince: number
  canMessage: boolean
}

const defaultText = (firstName: string) =>
  `שלום ${firstName || ''}, מה שלומך? איך הדברים מתקדמים? אשמח לשמוע מה קורה ובמה אפשר לעזור.`.replace('שלום ,', 'שלום,')

/**
 * VIP profiles (packages 2, 3 and 4) that nobody has handled for two weeks. Each one has a check-in
 * message ready to send to the candidate ("how are you, how are things"), or a "handled" button for
 * when it was taken care of another way. Nothing is shown when no one is overdue.
 */
export function CareReminders({ locale }: { locale: string }) {
  const [list, setList] = useState<Due[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const he = locale === 'he'

  const auth = useCallback(async () => {
    const { data } = await createClient().auth.getSession()
    return { Authorization: `Bearer ${data.session?.access_token ?? ''}` }
  }, [])

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/matchmaker/care', { headers: await auth() })
        if (res.ok) setList((await res.json()).due ?? [])
      } catch { /* the reminders simply do not show */ }
    })()
  }, [auth])

  const act = async (d: Due, action: 'checkin' | 'handled') => {
    setBusy(d.profileId)
    setError('')
    try {
      const res = await fetch('/api/matchmaker/care', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await auth()) },
        body: JSON.stringify({ profileId: d.profileId, action, body: text }),
      })
      if (res.ok) {
        setList((prev) => prev.filter((x) => x.profileId !== d.profileId))
        setOpen(null)
      } else {
        setError((await res.json().catch(() => ({}))).message ?? 'הפעולה נכשלה.')
      }
    } catch {
      setError('הפעולה נכשלה. נסו שוב.')
    } finally {
      setBusy(null)
    }
  }

  if (list.length === 0) return null

  return (
    <div className="rounded-2xl bg-white p-6 flex flex-col gap-3 border-s-4 border-amber-400">
      <div>
        <h2 className="text-xl font-bold text-forest-800">
          {he ? `פרופילי VIP שמחכים להתייחסות (${list.length})` : `VIP profiles waiting for attention (${list.length})`}
        </h2>
        <p className="text-sm text-forest-500 mt-1">
          {he
            ? 'מועמדים בחבילה בתשלום מקבלים ליווי: לפחות פעם בשבועיים צריך להתעניין בהם או להציע להם הצעה.'
            : 'People on a paid package get guidance: at least every two weeks someone should check in or offer a proposal.'}
        </p>
      </div>

      <ul className="flex flex-col gap-2">
        {list.map((d) => (
          <li key={d.profileId} className="rounded-2xl border border-forest-100 px-4 py-3 text-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="font-semibold text-forest-800">
                {d.name || (he ? 'מועמד או מועמדת' : 'Candidate')}
                <VipBadge level={d.package} he={he} className="ms-2" />
                <span className="font-normal text-forest-400"> · {he ? `${d.daysSince} ימים בלי התייחסות` : `${d.daysSince} days without contact`}</span>
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  href={`/${locale}/matchmaker/profiles/${d.profileId}`}
                  className="h-10 px-4 rounded-lg border border-forest-200 text-forest-700 hover:bg-forest-50 text-xs font-bold inline-flex items-center shadow-sm"
                >
                  {he ? 'לפרופיל' : 'Open'}
                </Link>
                {d.canMessage && (
                  <button
                    type="button"
                    onClick={() => { setOpen(open === d.profileId ? null : d.profileId); setText(defaultText(d.firstName)); setError('') }}
                    className="h-10 px-4 rounded-lg bg-forest-800 hover:bg-forest-700 text-white text-xs font-bold"
                  >
                    {he ? 'שלח התעניינות' : 'Send a check-in'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy === d.profileId}
                  onClick={() => act(d, 'handled')}
                  className="h-10 px-4 rounded-lg border border-forest-200 text-forest-600 hover:bg-forest-50 text-xs font-bold disabled:opacity-50 shadow-sm"
                >
                  {he ? 'סמן כטופל' : 'Mark handled'}
                </button>
              </div>
            </div>

            {open === d.profileId && (
              <div className="flex flex-col gap-2">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={3}
                  maxLength={2000}
                  className="w-full rounded-2xl border border-forest-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-forest-300"
                />
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={busy === d.profileId || !text.trim()}
                    onClick={() => act(d, 'checkin')}
                    className="h-10 px-5 rounded-lg bg-forest-500 hover:bg-forest-600 text-white text-xs font-bold disabled:opacity-50"
                  >
                    {busy === d.profileId ? (he ? 'שולח...' : 'Sending...') : (he ? 'שליחה' : 'Send')}
                  </button>
                  {error && <span className="text-xs text-red-600" role="alert">{error}</span>}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
