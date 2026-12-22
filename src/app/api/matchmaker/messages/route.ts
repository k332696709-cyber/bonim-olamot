import { NextRequest, NextResponse } from 'next/server'
import { candidateOfProfile, clean, notifyCandidateOfMessage, staffFrom } from '@/lib/server/messages'
import { matchmakerGender } from '@/lib/server/gender'

export const runtime = 'nodejs'

const uuid = /^[0-9a-f-]{36}$/i

/** The match has this candidate as one of its sides, and the caller is its matchmaker, the colleague on it, or an admin. */
async function handlesMatch(admin: any, mm: any, matchId: string, profileId: string): Promise<boolean> {
  const { data: match } = await admin.from('matches').select('female_id, male_id, matchmaker_id, co_matchmaker_id').eq('id', matchId).maybeSingle()
  if (!match || (match.female_id !== profileId && match.male_id !== profileId)) return false
  return !!mm.is_admin || match.matchmaker_id === mm.id || match.co_matchmaker_id === mm.id
}

/**
 * Without profileId: the candidates who wrote back and were not read yet (for the dashboard).
 * With profileId: the general conversation with that candidate (messages that are not about a proposal).
 * With profileId and matchId: the conversation about that proposal, which the matchmaker handling it, their
 * colleague on it and the administrator see.
 * A matchmaker sees only their own general conversation; the administrator sees all.
 * Opening a conversation marks the candidate's replies as read.
 */
export async function GET(req: NextRequest) {
  const s = await staffFrom(req)
  if ('error' in s) return s.error
  const { admin, mm } = s
  const profileId = req.nextUrl.searchParams.get('profileId')

  if (!profileId) {
    let q = admin.from('candidate_messages').select('candidate_user_id, match_id, created_at').eq('from_candidate', true).is('read_at', null)
    if (!mm.is_admin) q = q.eq('matchmaker_id', mm.id)
    const { data: rows } = await q.order('created_at', { ascending: false }).limit(200)
    // One entry per candidate and conversation: the general one, or one proposal's.
    const byUser = new Map<string, { userId: string; matchId: string | null; count: number; last: string }>()
    for (const r of rows ?? []) {
      const key = `${r.candidate_user_id}|${r.match_id ?? ''}`
      const e = byUser.get(key)
      byUser.set(key, { userId: r.candidate_user_id, matchId: r.match_id ?? null, count: (e?.count ?? 0) + 1, last: e?.last ?? r.created_at })
    }
    const unread: { profileId: string | null; matchId: string | null; name: string; count: number; last: string }[] = []
    for (const e of Array.from(byUser.values())) {
      const userId = e.userId
      let name = ''
      let pid: string | null = null
      for (const table of ['male_registrations', 'female_registrations']) {
        const { data } = await admin.from(table).select('profile_id, answers').eq('user_id', userId).maybeSingle()
        if (data) { pid = data.profile_id ?? null; name = `${data.answers?.fullName ?? ''} ${data.answers?.lastName ?? ''}`.trim(); break }
      }
      unread.push({ profileId: pid, matchId: e.matchId, name, count: e.count, last: e.last })
    }
    return NextResponse.json({ unread })
  }

  if (!uuid.test(profileId)) return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  const matchId = req.nextUrl.searchParams.get('matchId')
  if (matchId && !uuid.test(matchId)) return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  const c = await candidateOfProfile(admin, profileId)
  if (!c) return NextResponse.json({ messages: [], reachable: false })

  // A proposal's conversation is open to whoever handles that proposal; the general one only to its own writer.
  if (matchId && !(await handlesMatch(admin, mm, matchId, profileId))) {
    return NextResponse.json({ message: 'השידוך הזה מטופל על ידי שדכן אחר או שדכנית אחרת.' }, { status: 403 })
  }
  const scope = (q: any) => {
    if (matchId) return q.eq('match_id', matchId)
    const general = q.is('match_id', null)
    return mm.is_admin ? general : general.eq('matchmaker_id', mm.id)
  }

  const { data } = await scope(
    admin
      .from('candidate_messages')
      .select('id, matchmaker_id, from_candidate, body, created_at, read_at, matchmakers(first_name, last_name)')
      .eq('candidate_user_id', c.userId),
  ).order('created_at', { ascending: true }).limit(300)

  // The candidate's replies are now read.
  await scope(
    admin.from('candidate_messages').update({ read_at: new Date().toISOString() })
      .eq('candidate_user_id', c.userId).eq('from_candidate', true).is('read_at', null),
  )

  return NextResponse.json({
    reachable: true,
    messages: (data ?? []).map((m: any) => ({
      id: m.id,
      fromCandidate: m.from_candidate,
      body: m.body,
      at: m.created_at,
      matchmaker: m.matchmakers ? `${m.matchmakers.first_name ?? ''} ${m.matchmakers.last_name ?? ''}`.trim() : '',
      mine: m.matchmaker_id === mm.id,
    })),
  })
}

/** A matchmaker or the administrator writes to a candidate. Body: { profileId, body, matchId? } (matchId: the message is about that proposal). */
export async function POST(req: NextRequest) {
  const s = await staffFrom(req)
  if ('error' in s) return s.error
  const { admin, mm } = s
  let body: { profileId?: string; body?: string; matchId?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  const profileId = String(body.profileId ?? '')
  const text = clean(body.body)
  if (!uuid.test(profileId) || !text) return NextResponse.json({ message: 'נא לכתוב הודעה.' }, { status: 422 })

  const matchId = body.matchId ? String(body.matchId) : null
  if (matchId && !uuid.test(matchId)) return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  if (matchId && !(await handlesMatch(admin, mm, matchId, profileId))) {
    return NextResponse.json({ message: 'השידוך הזה מטופל על ידי שדכן אחר או שדכנית אחרת.' }, { status: 403 })
  }
  const c = await candidateOfProfile(admin, profileId)
  if (!c) return NextResponse.json({ message: 'אי אפשר לשלוח למועמד הזה: אין לו חשבון באתר.' }, { status: 404 })

  const { error } = await admin
    .from('candidate_messages')
    .insert({ candidate_user_id: c.userId, matchmaker_id: mm.id, from_candidate: false, body: text, ...(matchId ? { match_id: matchId } : {}) })
  if (error) {
    console.error('message send failed:', error.message)
    return NextResponse.json({ message: 'השליחה נכשלה. נסו שוב.' }, { status: 502 })
  }
  await notifyCandidateOfMessage(c, `${mm.first_name ?? ''} ${mm.last_name ?? ''}`.trim(), await matchmakerGender(admin, mm.email))
  return NextResponse.json({ ok: true })
}
