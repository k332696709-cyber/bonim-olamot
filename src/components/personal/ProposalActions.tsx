'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { pick, useViewerGender } from '@/lib/i18n/gender'
import { RESPONSES, type ProposalResponse } from '@/lib/proposalStatus'

async function authed(path: string, init: RequestInit = {}) {
  const { data } = await createClient().auth.getSession()
  return fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}), Authorization: `Bearer ${data.session?.access_token ?? ''}` },
  })
}

// What the buttons say to the person answering (their own gender), and what the answer is called afterwards.
const LABEL: Record<ProposalResponse, { m: string; f: string; en: string }> = {
  interested: { m: 'מעוניין', f: 'מעוניינת', en: 'Interested' },
  more_info: { m: 'מבקש מידע נוסף', f: 'מבקשת מידע נוסף', en: 'I need more information' },
  declined: { m: 'לא מעוניין', f: 'לא מעוניינת', en: 'Not interested' },
}
const TONE: Record<ProposalResponse, string> = {
  interested: 'bg-navy-800 text-white hover:bg-navy-700 border-navy-800',
  more_info: 'bg-white text-navy-800 hover:bg-navy-50 border-navy-300',
  declined: 'bg-white text-burgundy-600 hover:bg-burgundy-50 border-burgundy-300',
}

/**
 * The three answers to a proposal: interested, needs more information, not interested. Pressing one opens an
 * optional note to the matchmaker, then it is sent. The answer can be changed later. The other side never sees it.
 */
export function ProposalResponseBox({
  matchId, he, current, hasMatchmaker, onSaved,
}: { matchId: string; he: boolean; current: ProposalResponse | null; hasMatchmaker: boolean; onSaved: (r: ProposalResponse) => void }) {
  const vg = useViewerGender()
  const [choice, setChoice] = useState<ProposalResponse | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)

  const label = (r: ProposalResponse) => (he ? pick(vg, LABEL[r].m, LABEL[r].f) : LABEL[r].en)

  const send = async () => {
    if (!choice) return
    setBusy(true)
    setError('')
    try {
      const res = await authed('/api/candidate/respond', { method: 'POST', body: JSON.stringify({ matchId, response: choice, note }) })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.message ?? 'bad')
      onSaved(choice)
      setChoice(null)
      setNote('')
      setEditing(false)
    } catch (e) {
      setError(e instanceof Error && e.message !== 'bad' ? e.message : he ? 'השליחה נכשלה. נסו שוב.' : 'Sending failed. Try again.')
    } finally {
      setBusy(false)
    }
  }

  // Already answered: show the answer, with a way to change it.
  if (current && !editing) {
    return (
      <div className="rounded-2xl bg-sand px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-navy-700">
          {he ? 'התגובה שלך להצעה: ' : 'Your answer to this proposal: '}
          <span className="font-bold text-navy-800">{label(current)} ✓</span>
        </p>
        <button type="button" onClick={() => { setEditing(true); setChoice(null) }} className="text-sm font-semibold text-navy-500 underline">
          {he ? 'שינוי התגובה' : 'Change my answer'}
        </button>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-navy-100 px-5 py-4 flex flex-col gap-3">
      <p className="text-sm font-bold text-navy-800">{he ? 'מה דעתך על ההצעה?' : 'What do you think of this proposal?'}</p>
      <div className="flex flex-wrap gap-2">
        {RESPONSES.map((r) => (
          <button
            key={r} type="button" aria-pressed={choice === r} onClick={() => setChoice(r)}
            className={`h-11 px-5 rounded-full border-2 text-sm font-semibold transition-colors ${TONE[r]} ${choice === r ? 'ring-4 ring-offset-2 ring-burgundy-300' : ''}`}
          >
            {label(r)}
          </button>
        ))}
      </div>

      {choice && (
        <div className="flex flex-col gap-2">
          {hasMatchmaker && (
            <textarea
              value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={2000}
              placeholder={he ? 'הערה לשדכן או לשדכנית (לא חובה)' : 'A note to the matchmaker (optional)'}
              className="rounded-2xl border border-navy-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-navy-300"
            />
          )}
          <div className="flex items-center gap-3">
            <button type="button" disabled={busy} onClick={send} className="h-11 px-6 rounded-full bg-burgundy-500 hover:bg-burgundy-600 disabled:opacity-50 text-white text-sm font-bold">
              {busy ? (he ? 'שולח...' : 'Sending…') : he ? 'שליחת התגובה' : 'Send my answer'}
            </button>
            {editing && (
              <button type="button" onClick={() => { setEditing(false); setChoice(null) }} className="text-sm text-navy-500 underline">{he ? 'ביטול' : 'Cancel'}</button>
            )}
          </div>
        </div>
      )}
      {error && <p className="text-sm text-burgundy-600" role="alert">{error}</p>}
      <p className="text-xs text-navy-400">{he ? 'התגובה שלך מגיעה רק לשדכן או לשדכנית, ולא לצד השני.' : 'Your answer goes to the matchmaker only, not to the other side.'}</p>
    </div>
  )
}

interface Msg { id: string; mine: boolean; body: string; at: string }

/**
 * "A conversation about the proposal": a direct conversation with the matchmaker who handles this very
 * proposal. It stays open after the proposal was answered. Messages here are not mixed with the general messages.
 */
export function ProposalChat({
  matchId, he, matchmakerName, hasMatchmaker, unread, onRead,
}: { matchId: string; he: boolean; matchmakerName: string; hasMatchmaker: boolean; unread: number; onRead: () => void }) {
  const vg = useViewerGender()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Msg[] | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const res = await authed(`/api/candidate/messages?matchId=${matchId}`)
      if (!res.ok) throw new Error('bad')
      setMessages((await res.json()).messages ?? [])
      // Opening the conversation marks what was written to the candidate as read.
      await authed('/api/candidate/messages', { method: 'PATCH', body: JSON.stringify({ matchId }) })
      onRead()
    } catch {
      setError(he ? 'לא הצלחנו לטעון את השיחה.' : 'Could not load the conversation.')
    }
  }, [matchId, he, onRead])

  useEffect(() => { if (open) load() }, [open, load])

  const send = async () => {
    if (!text.trim()) return
    setBusy(true)
    setError('')
    try {
      const res = await authed('/api/candidate/messages', { method: 'POST', body: JSON.stringify({ matchId, body: text }) })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.message ?? 'bad')
      setText('')
      await load()
    } catch (e) {
      setError(e instanceof Error && e.message !== 'bad' ? e.message : he ? 'השליחה נכשלה. נסו שוב.' : 'Sending failed. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const when = (iso: string) => new Date(iso).toLocaleString(he ? 'he-IL' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })

  if (!hasMatchmaker) {
    return (
      <p className="text-sm text-navy-400">
        {he ? 'ברגע ששדכן או שדכנית יטפלו בהצעה, אפשר יהיה לשוחח איתם כאן.' : 'Once a matchmaker takes this proposal, you can talk to them here.'}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="self-start h-11 px-6 rounded-full border border-navy-200 text-navy-700 hover:bg-navy-50 text-sm font-semibold inline-flex items-center gap-2"
      >
        {he ? 'שיחה על ההצעה' : 'Conversation about this proposal'}
        {unread > 0 && <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-burgundy-500 text-white text-[11px] font-bold inline-flex items-center justify-center">{unread}</span>}
      </button>

      {open && (
        <div className="rounded-2xl border border-navy-100 p-4 flex flex-col gap-3">
          <p className="text-xs text-navy-400">
            {he
              ? `שיחה ישירה עם ${matchmakerName || 'השדכן או השדכנית'} על ההצעה הזאת בלבד. היא נשארת פתוחה גם אחרי שענית להצעה.`
              : `A direct conversation with ${matchmakerName || 'the matchmaker'} about this proposal only. It stays open after you answer.`}
          </p>
          {messages === null && !error && <p className="text-sm text-navy-400">{he ? 'טוענים...' : 'Loading…'}</p>}
          {messages && messages.length === 0 && <p className="text-sm text-navy-400">{he ? 'עדיין לא נכתבו הודעות בשיחה הזאת.' : 'No messages in this conversation yet.'}</p>}
          {messages && messages.length > 0 && (
            <ul className="flex flex-col gap-2 max-h-80 overflow-y-auto">
              {messages.map((m) => (
                <li key={m.id} className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm ${m.mine ? 'self-end bg-burgundy-500 text-white' : 'self-start bg-sand text-navy-800'}`}>
                  <p className="whitespace-pre-wrap break-words">{m.body}</p>
                  <p className={`text-[10px] mt-1 ${m.mine ? 'text-white/70' : 'text-navy-400'}`}>{when(m.at)}</p>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={(e) => { e.preventDefault(); send() }} className="flex gap-2">
            <input
              value={text} maxLength={2000} onChange={(e) => setText(e.target.value)}
              placeholder={he ? pick(vg, 'כתוב הודעה...', 'כתבי הודעה...') : 'Write a message…'}
              className="flex-1 h-12 rounded-full border border-navy-100 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-navy-300"
            />
            <button type="submit" disabled={busy || !text.trim()} className="h-12 px-6 rounded-full bg-burgundy-500 hover:bg-burgundy-600 disabled:opacity-40 text-white text-sm font-bold">
              {he ? 'שליחה' : 'Send'}
            </button>
          </form>
          {error && <p className="text-sm text-burgundy-600" role="alert">{error}</p>}
        </div>
      )}
    </div>
  )
}
