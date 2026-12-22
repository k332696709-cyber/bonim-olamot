import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { findRegistration } from '@/lib/server/photos'
import { clean } from '@/lib/server/messages'
import { sendMail } from '@/lib/server/notify'
import { isResponse, proposalStatus, STATUS_LABEL, type ProposalResponse } from '@/lib/proposalStatus'

export const runtime = 'nodejs'

/**
 * A candidate answers a proposal a matchmaker opened for them: interested, needs more information, or not
 * interested. Optional note: it is saved in that proposal's conversation, so the matchmaker reads it there.
 * The candidate may change the answer later. The other side never sees this answer; only the matchmaker
 * does, as one combined status.
 * Body: { matchId, response, note? }.
 */
export async function POST(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return NextResponse.json({ message: 'הפעולה אינה זמינה כרגע.' }, { status: 503 })
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 })

  let body: { matchId?: unknown; response?: unknown; note?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  const matchId = String(body.matchId ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(matchId) || !isResponse(body.response)) {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  const response: ProposalResponse = body.response
  const note = clean(body.note)

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } }) as any
  const { data: caller } = await admin.auth.getUser(token)
  if (!caller?.user) return NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 })
  const found = await findRegistration(admin, caller.user.id)
  const profileId: string | undefined = found?.reg.profile_id
  if (!found || !profileId) return NextResponse.json({ message: 'ההרשמה עדיין ממתינה לאישור.' }, { status: 403 })

  const side: 'female' | 'male' = found.gender === 'female' ? 'female' : 'male'
  const { data: match } = await admin
    .from('matches')
    .select('id, female_id, male_id, status, matchmaker_id, co_matchmaker_id, female_response, male_response, matchmakers!matches_matchmaker_id_fkey(email), co:matchmakers!matches_co_matchmaker_id_fkey(email)')
    .eq('id', matchId)
    .maybeSingle()
  // Only a side of this very proposal may answer it.
  if (!match || match[`${side}_id`] !== profileId) return NextResponse.json({ message: 'ההצעה לא נמצאה.' }, { status: 404 })
  if (match.status === 'rejected') return NextResponse.json({ message: 'ההצעה הזאת ירדה מהפרק.' }, { status: 409 })

  const now = new Date().toISOString()
  const { error } = await admin
    .from('matches')
    .update({ [`${side}_response`]: response, [`${side}_response_at`]: now, updated_at: now })
    .eq('id', matchId)
  if (error) {
    console.error('proposal response failed:', error.message)
    return NextResponse.json({ message: 'השמירה נכשלה. נסו שוב.' }, { status: 502 })
  }

  // The note goes into the proposal's conversation, to the matchmaker who handles it.
  const matchmakerId: string | null = match.matchmaker_id ?? match.co_matchmaker_id ?? null
  if (note && matchmakerId) {
    const { error: msgErr } = await admin
      .from('candidate_messages')
      .insert({ candidate_user_id: caller.user.id, matchmaker_id: matchmakerId, from_candidate: true, body: note, match_id: matchId })
    if (msgErr) console.error('response note failed:', msgErr.message)
  }

  // Tell the matchmakers handling the proposal (no names, no text).
  const status = proposalStatus(
    side === 'female' ? response : match.female_response,
    side === 'male' ? response : match.male_response,
  )
  const emails = [match.matchmakers?.email, match.co?.email].filter(Boolean) as string[]
  for (const to of Array.from(new Set(emails))) {
    await sendMail(to, 'תגובה חדשה להצעה', ['אחד הצדדים הגיב להצעה שפתחת.', `המצב עכשיו: ${STATUS_LABEL[status].he}.`], '/he/matchmaker')
  }

  return NextResponse.json({ ok: true, response })
}
