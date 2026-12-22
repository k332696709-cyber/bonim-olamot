import { NextRequest, NextResponse } from 'next/server'
import { clean, serviceClient } from '@/lib/server/messages'
import { sendMail } from '@/lib/server/notify'
import { findRegistration } from '@/lib/server/photos'

export const runtime = 'nodejs'

async function whoIs(req: NextRequest) {
  const admin = serviceClient()
  if (!admin) return { error: NextResponse.json({ message: 'הפעולה אינה זמינה כרגע.' }, { status: 503 }) }
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return { error: NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 }) }
  const { data: caller } = await admin.auth.getUser(token)
  if (!caller?.user) return { error: NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 }) }
  return { admin, userId: caller.user.id as string }
}

/**
 * The messages of the signed-in candidate. Two separate places:
 *  - without matchId: the messages from the site team that are NOT about a proposal (threads, one per sender), plus
 *    how many are unread and how many unread messages each proposal has (`unreadByMatch`);
 *  - with matchId: the conversation about that one proposal, with the matchmaker who handles it.
 */
export async function GET(req: NextRequest) {
  const w = await whoIs(req)
  if ('error' in w) return w.error
  const matchId = req.nextUrl.searchParams.get('matchId')

  if (matchId) {
    if (!/^[0-9a-f-]{36}$/i.test(matchId)) return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
    const found = await findRegistration(w.admin, w.userId)
    const pid = found?.reg.profile_id
    const { data: match } = await w.admin.from('matches').select('female_id, male_id').eq('id', matchId).maybeSingle()
    if (!pid || !match || (match.female_id !== pid && match.male_id !== pid)) return NextResponse.json({ message: 'ההצעה לא נמצאה.' }, { status: 404 })
    const { data } = await w.admin
      .from('candidate_messages')
      .select('id, from_candidate, body, created_at')
      .eq('candidate_user_id', w.userId).eq('match_id', matchId)
      .order('created_at', { ascending: true })
      .limit(300)
    return NextResponse.json({ messages: (data ?? []).map((m: any) => ({ id: m.id, mine: m.from_candidate, body: m.body, at: m.created_at })) })
  }

  const { data } = await w.admin
    .from('candidate_messages')
    .select('id, matchmaker_id, match_id, from_candidate, body, created_at, read_at, matchmakers(first_name, last_name, is_admin)')
    .eq('candidate_user_id', w.userId)
    .order('created_at', { ascending: true })
    .limit(500)

  const threads = new Map<string, { matchmakerId: string; name: string; isAdmin: boolean; messages: any[] }>()
  const unreadByMatch: Record<string, number> = {}
  let unread = 0
  for (const m of data ?? []) {
    if (m.match_id) {
      // A message about a proposal belongs to that proposal, not to the general messages.
      if (!m.from_candidate && !m.read_at) unreadByMatch[m.match_id] = (unreadByMatch[m.match_id] ?? 0) + 1
      continue
    }
    let t = threads.get(m.matchmaker_id)
    if (!t) {
      t = {
        matchmakerId: m.matchmaker_id,
        name: m.matchmakers ? `${m.matchmakers.first_name ?? ''} ${m.matchmakers.last_name ?? ''}`.trim() : '',
        isAdmin: !!m.matchmakers?.is_admin,
        messages: [],
      }
      threads.set(m.matchmaker_id, t)
    }
    t.messages.push({ id: m.id, mine: m.from_candidate, body: m.body, at: m.created_at })
    if (!m.from_candidate && !m.read_at) unread++
  }
  const list = Array.from(threads.values()).sort((a, b) => b.messages[b.messages.length - 1].at.localeCompare(a.messages[a.messages.length - 1].at))
  return NextResponse.json({ threads: list, unread, unreadByMatch })
}

/** The candidate answers in a conversation a matchmaker started (Body: { matchmakerId, body }), or writes to the matchmaker of one of their matches (Body: { matchId, body }). */
export async function POST(req: NextRequest) {
  const w = await whoIs(req)
  if ('error' in w) return w.error
  let body: { matchmakerId?: string; matchId?: string; body?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  const text = clean(body.body)
  let matchmakerId = String(body.matchmakerId ?? '')
  let linkedMatchId: string | null = null
  if (!text) return NextResponse.json({ message: 'נא לכתוב הודעה.' }, { status: 422 })

  if (body.matchId) {
    // Writing to the matchmaker who opened one of the candidate's own matches.
    const matchId = String(body.matchId)
    if (!/^[0-9a-f-]{36}$/i.test(matchId)) return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
    const found = await findRegistration(w.admin, w.userId)
    const pid = found?.reg.profile_id
    const { data: match } = await w.admin.from('matches').select('female_id, male_id, matchmaker_id, co_matchmaker_id').eq('id', matchId).maybeSingle()
    if (!pid || !match || (match.female_id !== pid && match.male_id !== pid)) return NextResponse.json({ message: 'ההצעה לא נמצאה.' }, { status: 404 })
    matchmakerId = match.matchmaker_id ?? match.co_matchmaker_id ?? ''
    linkedMatchId = matchId
    if (!matchmakerId) return NextResponse.json({ message: 'עדיין אין שדכן או שדכנית שמטפלים בהצעה הזאת.' }, { status: 409 })
  } else {
    if (!/^[0-9a-f-]{36}$/i.test(matchmakerId)) return NextResponse.json({ message: 'נא לכתוב הודעה.' }, { status: 422 })
    // Otherwise a candidate answers in a general conversation a matchmaker started (not one about a proposal).
    const { data: started } = await w.admin
      .from('candidate_messages').select('id').eq('candidate_user_id', w.userId).eq('matchmaker_id', matchmakerId).eq('from_candidate', false).is('match_id', null).limit(1)
    if (!started || started.length === 0) return NextResponse.json({ message: 'אפשר להשיב רק להודעה ששדכן או שדכנית שלחו.' }, { status: 403 })
  }

  const { error } = await w.admin
    .from('candidate_messages').insert({ candidate_user_id: w.userId, matchmaker_id: matchmakerId, from_candidate: true, body: text, ...(linkedMatchId ? { match_id: linkedMatchId } : {}) })
  if (error) {
    console.error('candidate reply failed:', error.message)
    return NextResponse.json({ message: 'השליחה נכשלה. נסו שוב.' }, { status: 502 })
  }

  // The matchmaker is told by email that someone answered (without the text).
  const { data: mm } = await w.admin.from('matchmakers').select('email').eq('id', matchmakerId).maybeSingle()
  if (mm?.email) await sendMail(mm.email, 'התקבלה תשובה להודעה שלך', ['יש תשובה חדשה להודעה ששלחת.'], '/he/matchmaker')
  return NextResponse.json({ ok: true })
}

/** The candidate opened the general messages, or (with matchId) one proposal's conversation: what was written to them is now read. */
export async function PATCH(req: NextRequest) {
  const w = await whoIs(req)
  if ('error' in w) return w.error
  let matchId: string | null = null
  try { matchId = (await req.json())?.matchId ?? null } catch { /* no body: the general messages */ }
  let q = w.admin
    .from('candidate_messages').update({ read_at: new Date().toISOString() })
    .eq('candidate_user_id', w.userId).eq('from_candidate', false).is('read_at', null)
  if (matchId) {
    if (!/^[0-9a-f-]{36}$/i.test(String(matchId))) return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
    q = q.eq('match_id', String(matchId))
  } else {
    q = q.is('match_id', null)
  }
  await q
  return NextResponse.json({ ok: true })
}
