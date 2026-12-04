'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Match {
  id: string
  name: string
  age: number | null
  city: string
  community: string
  style: string
  score: number
  highlights: string[]
  conflicts: string[]
  violations: string[]
}

const FEE_MIN = 5000
const FEE_MAX = 10000

async function authed(path: string, init: RequestInit = {}) {
  const { data } = await createClient().auth.getSession()
  return fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}), Authorization: `Bearer ${data.session?.access_token ?? ''}` },
  })
}

/**
 * The match engine on a candidate's page. It lists the people on the other side by compatibility, shows in
 * bright red anything that goes against what either of them wrote, and lets the matchmaker open the match
 * from here by sending the fee to both. A candidate in the middle of a match gets only a notice.
 */
export function OpenMatchPanel({ profileId, gender, name }: { profileId: string; gender: 'male' | 'female'; name: string }) {
  const [busy, setBusy] = useState(false)
  const [matches, setMatches] = useState<Match[] | null>(null)
  const [error, setError] = useState('')
  const [pick, setPick] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState('')

  const load = useCallback(async () => {
    setError('')
    try {
      const res = await authed(`/api/matchmaker/profile-matches?profileId=${profileId}`)
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.message ?? 'bad')
      setBusy(!!json.busy)
      setMatches(json.matches ?? [])
    } catch (e) {
      setError(e instanceof Error && e.message !== 'bad' ? e.message : 'לא ניתן לטעון את ההתאמות.')
    }
  }, [profileId])
  useEffect(() => { load() }, [load])

  const chosen = matches?.find((m) => m.id === pick) ?? null
  const status = gender === 'female' ? 'המיועדת' : 'המיועד'

  const send = async () => {
    if (!chosen) return
    const n = Number(amount)
    if (!Number.isInteger(n) || n < FEE_MIN || n > FEE_MAX) {
      setError(`הסכום חייב להיות בין ${FEE_MIN.toLocaleString('he-IL')} ל-${FEE_MAX.toLocaleString('he-IL')} ש"ח.`)
      return
    }
    if (chosen.violations.length > 0 && !window.confirm('יש אי-התאמה לדרישות שנכתבו בשאלון. להמשיך בכל זאת?')) return
    setSending(true)
    setError('')
    try {
      const res = await authed('/api/matchmaker/match-fee', {
        method: 'POST',
        body: JSON.stringify({
          amount: n,
          femaleId: gender === 'female' ? profileId : chosen.id,
          maleId: gender === 'male' ? profileId : chosen.id,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.message ?? 'bad')
      setDone(`השידוך נפתח והסכום נשלח לשני הצדדים. ההתקדמות מופיעה בלוח הבקרה, במעקב השידוכים.`)
      setPick(null)
      setBusy(true)
    } catch (e) {
      setError(e instanceof Error && e.message !== 'bad' ? e.message : 'הפתיחה נכשלה. נסו שוב.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 px-6 py-5 flex flex-col gap-4">
      <div>
        <h2 className="font-semibold text-navy-500 text-base">מנוע התאמה ופתיחת שידוך</h2>
        <p className="text-xs text-gray-400">מי הכי מתאים ל{name || status}, לפי אחוזי התאמה. אפשר לפתוח שידוך ישירות מכאן.</p>
      </div>

      {done && <p className="rounded-2xl bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3" role="status">{done}</p>}
      {error && <p className="rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3" role="alert">{error}</p>}

      {busy && !done && (
        <p className="rounded-2xl bg-burgundy-50 border border-burgundy-200 text-burgundy-600 text-sm font-semibold px-4 py-3">
          {status} באמצע שידוך, ולכן אי אפשר לפתוח שידוך נוסף.
        </p>
      )}

      {!busy && matches === null && !error && <p className="text-sm text-gray-400">מחפשים התאמות...</p>}
      {!busy && matches && matches.length === 0 && <p className="text-sm text-gray-400">אין כרגע פרופילים פנויים בצד השני.</p>}

      {!busy && matches && matches.length > 0 && (
        <ul className="flex flex-col gap-2">
          {matches.map((m) => {
            const on = pick === m.id
            return (
              <li key={m.id} className={`rounded-2xl border ${on ? 'border-navy-400 bg-[#f6f6f6]' : 'border-gray-200'}`}>
                <button type="button" onClick={() => { setPick(on ? null : m.id); setError(''); setAmount('') }} className="w-full flex items-center gap-3 px-4 py-3 text-start">
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-navy-800">{m.name} {m.age ? `· ${m.age}` : ''}</span>
                    <span className="block text-xs text-gray-500">{[m.city, m.community].filter(Boolean).join(' · ')}</span>
                  </span>
                  {m.violations.length > 0 && (
                    <span className="shrink-0 rounded-full bg-red-600 text-white text-[11px] font-bold px-2.5 py-1">לא מתאים לדרישות ({m.violations.length})</span>
                  )}
                  <span className="shrink-0 text-xl font-light text-burgundy-500 tabular-nums" dir="ltr">{m.score}%</span>
                </button>

                {on && (
                  <div className="px-4 pb-4 flex flex-col gap-3">
                    {m.violations.length > 0 && (
                      <div className="rounded-xl bg-red-600 text-white px-4 py-3">
                        <p className="text-sm font-bold mb-1">לא מתאים לדרישות שנכתבו בשאלון</p>
                        <ul className="flex flex-col gap-1">
                          {m.violations.map((v) => <li key={v} className="text-sm">• {v}</li>)}
                        </ul>
                      </div>
                    )}
                    {m.highlights.length > 0 && (
                      <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3">
                        <p className="text-xs font-semibold text-green-700 mb-1">נקודות חוזק</p>
                        {m.highlights.map((h) => <p key={h} className="text-sm text-green-700">✓ {h}</p>)}
                      </div>
                    )}
                    {m.conflicts.length > 0 && (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3">
                        <p className="text-xs font-semibold text-amber-700 mb-1">שווה לברר</p>
                        {m.conflicts.map((c) => <p key={c} className="text-sm text-amber-700">◎ {c}</p>)}
                      </div>
                    )}

                    <div className="rounded-xl bg-[#f1f1f1] px-4 py-3 flex flex-col gap-2">
                      <p className="text-sm font-bold text-navy-700">פתיחת שידוך ושליחת הסכום</p>
                      <p className="text-xs text-gray-500">הסכום נשלח לשני הצדדים במייל ובאזור האישי, והם מאשרים אותו. התשלום עצמו עד שבוע אחרי סגירת הווארט או האירוסין.</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <input
                          value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))} inputMode="numeric" dir="ltr" maxLength={5}
                          placeholder={`${FEE_MIN}-${FEE_MAX}`} aria-label="סכום בש״ח"
                          className="h-10 w-32 rounded-lg border border-gray-200 bg-white px-3 text-sm"
                        />
                        <span className="text-sm text-gray-500">{'ש"ח'}</span>
                        <button type="button" disabled={sending || !amount} onClick={send}
                          className="h-10 px-5 rounded-full bg-burgundy-500 hover:bg-burgundy-600 disabled:opacity-40 text-white text-sm font-bold">
                          {sending ? 'פותח...' : 'פתיחת שידוך ושליחת הסכום'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
