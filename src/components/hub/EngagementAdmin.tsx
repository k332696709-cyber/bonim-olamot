'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { hebrewDate } from '@/lib/registration/birthDate'

interface Row {
  id: string; status: 'pending' | 'published' | 'hidden'; source: string; engaged_on: string
  groom_name: string; groom_father: string | null; groom_community: string | null; groom_city: string | null
  bride_name: string; bride_father: string | null; bride_community: string | null; bride_city: string | null
  consent_confirmed_at: string | null; verified_at: string | null
  submitter: { name: string; contact: string; relation: string } | null
}

async function authed(path: string, init: RequestInit = {}) {
  const { data } = await createClient().auth.getSession()
  return fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}), Authorization: `Bearer ${data.session?.access_token ?? ''}` },
  })
}

const STATUS_HE = { pending: 'ממתינה לאישור', published: 'מפורסמת', hidden: 'מוסתרת' } as const

/** Engagement announcements for the matchmakers: approve, hide, delete, and fill in what is missing. */
export function EngagementAdmin() {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [edits, setEdits] = useState<Record<string, Partial<Row>>>({})

  const load = useCallback(async () => {
    try {
      const res = await authed('/api/matchmaker/engagements')
      if (!res.ok) throw new Error('bad')
      const json = await res.json()
      setRows(json.engagements ?? [])
      setIsAdmin(!!json.isAdmin)
    } catch {
      setError('לא הצלחנו לטעון את המודעות.')
    }
  }, [])
  useEffect(() => { load() }, [load])

  const act = async (id: string, payload: Record<string, unknown>) => {
    setBusy(id); setError('')
    try {
      const res = await authed('/api/matchmaker/engagements', { method: 'PATCH', body: JSON.stringify({ id, ...payload }) })
      if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.message ?? 'bad')
      await load()
    } catch (e) {
      setError(e instanceof Error && e.message !== 'bad' ? e.message : 'הפעולה נכשלה.')
    } finally {
      setBusy(null)
    }
  }

  const field = (r: Row, k: keyof Row, placeholder: string) => (
    <input
      className="h-10 rounded-xl border border-forest-100 px-3 text-sm w-full"
      placeholder={placeholder}
      value={String((edits[r.id]?.[k] ?? r[k] ?? ''))}
      onChange={(e) => setEdits((s) => ({ ...s, [r.id]: { ...s[r.id], [k]: e.target.value } }))}
    />
  )

  const pending = (rows ?? []).filter((r) => r.status === 'pending').length

  return (
    <div className="rounded-2xl bg-white p-6 flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold text-forest-800">מודעות מאורסים</h2>
        <p className="text-sm text-forest-400">
          {'מודעה מופיעה באתר רק אחרי שלושה שלבים: השולח אישר שבני הזוג מסכימים, איש צוות בדק עם בני הזוג וסימן "נבדק", ומנהל האתר פרסם. כששידוך מגיע ל"סגירת ווארט" נוצרת מודעה, וגם אותה צריך לבדוק עם בני הזוג.'}
          {pending > 0 && <span className="font-semibold text-forest-600"> {pending} ממתינות.</span>}
        </p>
      </div>
      {error && <p className="text-sm text-burgundy-600" role="alert">{error}</p>}
      {rows === null && !error && <p className="text-sm text-forest-400">טוען...</p>}
      {rows && rows.length === 0 && <p className="text-sm text-forest-500">אין מודעות עדיין.</p>}
      <ul className="flex flex-col gap-3 max-h-[560px] overflow-y-auto">
        {(rows ?? []).map((r) => (
          <li key={r.id} className="rounded-2xl border border-forest-100 p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-forest-800">{r.groom_name} ו{r.bride_name}</p>
              <span className={`rounded-md text-xs font-bold px-3 py-1 ${r.status === 'pending' ? 'bg-orange-500 text-white' : r.status === 'published' ? 'bg-green-600 text-white' : 'bg-forest-100 text-forest-600'}`}>
                {STATUS_HE[r.status]}{r.source === 'demo' ? ' · דמו' : r.source === 'match' ? ' · משידוך' : ''}
              </span>
            </div>
            <p className="text-xs text-forest-400">{hebrewDate(r.engaged_on)}</p>
            <div className="rounded-xl bg-sand px-3 py-2 text-sm text-forest-700 flex flex-col gap-1">
              {r.submitter
                ? <p>נשלחה על ידי <strong>{r.submitter.name}</strong> ({r.submitter.relation}), ליצירת קשר: <span dir="ltr">{r.submitter.contact}</span></p>
                : <p>{r.source === 'match' ? 'נוצרה אוטומטית משידוך שנסגר: אין שולח, וצריך לבדוק עם בני הזוג.' : 'אין פרטי שולח.'}</p>}
              <p>{r.consent_confirmed_at ? '✓ השולח אישר שבני הזוג מסכימים לפרסום.' : 'אין אישור כתוב של השולח על הסכמת בני הזוג.'}</p>
              <p className={r.verified_at ? 'font-semibold text-green-700' : 'font-semibold text-forest-600'}>
                {r.verified_at ? '✓ נבדק מול בני הזוג' : 'עדיין לא נבדק מול בני הזוג'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {field(r, 'groom_name', 'שם החתן')}
              {field(r, 'bride_name', 'שם הכלה')}
              {field(r, 'groom_father', 'שם אב החתן')}
              {field(r, 'bride_father', 'שם אב הכלה')}
              {field(r, 'groom_community', 'חסידות/קהילה של החתן')}
              {field(r, 'bride_community', 'חסידות/קהילה של הכלה')}
              {field(r, 'groom_city', 'עיר החתן')}
              {field(r, 'bride_city', 'עיר הכלה')}
            </div>
            <div className="flex flex-wrap gap-2">
              {edits[r.id] && (
                <button type="button" disabled={busy === r.id} onClick={() => act(r.id, { fields: edits[r.id] }).then(() => setEdits((s) => { const n = { ...s }; delete n[r.id]; return n }))}
                  className="h-10 px-5 rounded-lg bg-forest-800 hover:bg-forest-700 text-white text-xs font-bold disabled:opacity-60">שמירת שינויים</button>
              )}
              {r.status !== 'published' && !r.verified_at && (
                <button type="button" disabled={busy === r.id}
                  onClick={() => { if (window.confirm('לסמן שבדקתם עם בני הזוג, והם מסכימים לפרסום המודעה?')) act(r.id, { verified: true }) }}
                  className="h-10 px-5 rounded-lg bg-forest-800 hover:bg-forest-700 text-white text-xs font-bold disabled:opacity-60">סימון: נבדק מול בני הזוג</button>
              )}
              {r.status !== 'published' && r.verified_at && isAdmin && (
                <button type="button" disabled={busy === r.id} onClick={() => act(r.id, { status: 'published' })}
                  className="h-10 px-5 rounded-lg bg-forest-500 hover:bg-forest-600 text-white text-xs font-bold disabled:opacity-60">פרסום באתר</button>
              )}
              {r.status !== 'published' && r.verified_at && !isAdmin && (
                <span className="self-center text-xs font-semibold text-forest-500">ממתינה לאישור מנהל האתר</span>
              )}
              {r.status === 'published' && (
                <button type="button" disabled={busy === r.id} onClick={() => act(r.id, { status: 'hidden' })}
                  className="h-10 px-5 rounded-lg border border-forest-200 text-forest-700 text-xs font-bold disabled:opacity-60 shadow-sm">הסתרה</button>
              )}
              <button type="button" disabled={busy === r.id} onClick={() => { if (window.confirm('למחוק את המודעה?')) act(r.id, { delete: true }) }}
                className="h-10 px-5 rounded-lg border border-burgundy-300 text-burgundy-600 text-xs font-bold disabled:opacity-60 shadow-sm">מחיקה</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
