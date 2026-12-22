'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

interface Unread { profileId: string | null; matchId: string | null; name: string; count: number; last: string }

/** Candidates who wrote back and were not read yet. Nothing is shown when there are none. */
export function MessagesInbox({ locale }: { locale: string }) {
  const [list, setList] = useState<Unread[]>([])

  useEffect(() => {
    ;(async () => {
      try {
        const { data } = await createClient().auth.getSession()
        const res = await fetch('/api/matchmaker/messages', { headers: { Authorization: `Bearer ${data.session?.access_token ?? ''}` } })
        if (res.ok) setList((await res.json()).unread ?? [])
      } catch { /* the messages are still on each candidate's page */ }
    })()
  }, [])

  if (list.length === 0) return null
  const total = list.reduce((n, u) => n + u.count, 0)

  return (
    <div className="rounded-[28px] bg-white p-6 flex flex-col gap-3 border-s-4 border-burgundy-500">
      <h2 className="text-xl font-bold text-navy-800">תשובות חדשות ממועמדים ({total})</h2>
      <ul className="flex flex-col gap-2">
        {list.map((u) => (
          <li key={`${u.profileId ?? u.name}|${u.matchId ?? ''}`} className="flex items-center justify-between gap-3 rounded-2xl border border-navy-100 px-4 py-3 text-sm">
            <span className="font-semibold text-navy-800">{u.name || 'מועמד או מועמדת'}
              <span className="font-normal text-navy-400"> · {u.count} {u.count === 1 ? 'הודעה חדשה' : 'הודעות חדשות'}</span>
              {u.matchId && <span className="ms-2 rounded-full bg-navy-50 text-navy-600 text-[11px] font-bold px-2.5 py-0.5">בנושא הצעה</span>}
            </span>
            {(u.matchId || u.profileId) && (
              <Link href={u.matchId ? `/${locale}/matchmaker#matches` : `/${locale}/matchmaker/profiles/${u.profileId}`} className="h-10 px-5 rounded-full bg-navy-800 hover:bg-navy-700 text-white text-xs font-bold inline-flex items-center">
                לקריאה ולמענה
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
