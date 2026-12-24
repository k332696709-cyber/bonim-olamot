'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Msg { id: string; fromCandidate: boolean; body: string; at: string; matchmaker: string; mine: boolean }

async function authed(path: string, init: RequestInit = {}) {
  const { data } = await createClient().auth.getSession()
  return fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}), Authorization: `Bearer ${data.session?.access_token ?? ''}` },
  })
}

/** One side's conversation about this proposal: the messages are linked to the proposal, not to the candidate in general. */
function SideConversation({ matchId, profileId, name }: { matchId: string; profileId: string; name: string }) {
  const [messages, setMessages] = useState<Msg[] | null>(null)
  const [reachable, setReachable] = useState(true)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      const res = await authed(`/api/matchmaker/messages?profileId=${profileId}&matchId=${matchId}`)
      if (!res.ok) throw new Error('bad')
      const json = await res.json()
      setMessages(json.messages ?? [])
      setReachable(json.reachable !== false)
    } catch {
      setNotice('לא הצלחנו לטעון את השיחה.')
    }
  }, [profileId, matchId])
  useEffect(() => { load() }, [load])

  const send = async () => {
    if (!text.trim()) return
    setBusy(true)
    setNotice('')
    try {
      const res = await authed('/api/matchmaker/messages', { method: 'POST', body: JSON.stringify({ profileId, matchId, body: text }) })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.message ?? 'bad')
      setText('')
      await load()
    } catch (e) {
      setNotice(e instanceof Error && e.message !== 'bad' ? e.message : 'השליחה נכשלה. נסו שוב.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {messages === null && !notice && <p className="text-xs text-gray-400">טוען...</p>}
      {messages && messages.length > 0 && (
        <ul className="flex flex-col gap-1.5 max-h-56 overflow-y-auto">
          {messages.map((m) => (
            <li key={m.id} className={`max-w-[90%] rounded-2xl px-3 py-2 text-xs ${m.fromCandidate ? 'self-start bg-sand text-forest-800' : 'self-end bg-forest-800 text-white'}`}>
              <p className={`text-[10px] mb-0.5 ${m.fromCandidate ? 'text-forest-400' : 'text-white/70'}`}>
                {m.fromCandidate ? name || 'המועמד או המועמדת' : m.mine ? 'אני' : m.matchmaker || 'שדכן או שדכנית'}
              </p>
              <p className="whitespace-pre-wrap break-words">{m.body}</p>
              <p className={`text-[10px] mt-0.5 ${m.fromCandidate ? 'text-forest-400' : 'text-white/70'}`}>{new Date(m.at).toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' })}</p>
            </li>
          ))}
        </ul>
      )}
      {messages && messages.length === 0 && reachable && <p className="text-xs text-gray-400">עדיין לא נכתבו הודעות על ההצעה הזאת.</p>}
      {!reachable && <p className="text-xs text-gray-500">למועמד או למועמדת הזה אין חשבון באתר, ולכן אי אפשר לשלוח הודעה.</p>}
      {reachable && (
        <div className="flex gap-2">
          <input
            value={text} maxLength={2000} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); send() } }}
            placeholder={`הודעה ל${name || 'מועמד או מועמדת'} על ההצעה`}
            className="flex-1 h-10 rounded-lg border border-forest-200 px-4 text-xs focus:outline-none focus:ring-2 focus:ring-forest-300 shadow-sm"
          />
          <button type="button" disabled={busy || !text.trim()} onClick={send} className="h-10 px-5 rounded-lg bg-forest-500 hover:bg-forest-600 disabled:opacity-40 text-white text-xs font-bold">שליחה</button>
        </div>
      )}
      {notice && <p className="text-xs text-forest-500" role="status">{notice}</p>}
    </div>
  )
}

/**
 * On a match card: the conversation about this proposal with each of the two sides. Messages here belong to this
 * proposal and are kept apart from the general messages on a candidate's page.
 */
export function MatchConversation({
  matchId, femaleId, femaleName, maleId, maleName,
}: { matchId: string; femaleId: string; femaleName: string; maleId: string; maleName: string }) {
  const [open, setOpen] = useState(false)
  const [side, setSide] = useState<'female' | 'male'>('female')

  return (
    <div className="mt-3 border-t border-gray-100 pt-3" dir="rtl">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="text-xs font-semibold text-forest-600 hover:text-forest-800 underline">
        {open ? 'סגירת השיחה על ההצעה' : 'שיחה על ההצעה עם המיועד והמיועדת'}
      </button>
      {open && (
        <div className="mt-2 flex flex-col gap-2">
          <div className="flex gap-2">
            {([['female', femaleName || 'המיועדת'], ['male', maleName || 'המיועד']] as const).map(([k, label]) => (
              <button
                key={k} type="button" onClick={() => setSide(k)} aria-pressed={side === k}
                className={`h-8 px-4 rounded-md text-xs font-bold border ${side === k ? 'bg-forest-800 text-white border-forest-800' : 'bg-white text-forest-600 border-forest-200 hover:bg-forest-50'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <SideConversation
            key={side} matchId={matchId}
            profileId={side === 'female' ? femaleId : maleId}
            name={side === 'female' ? femaleName : maleName}
          />
        </div>
      )}
    </div>
  )
}
