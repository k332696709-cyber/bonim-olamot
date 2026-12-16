/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { candidateOfProfile, clean, notifyCandidateOfMessage, staffFrom } from '@/lib/server/messages'
import { matchmakerGender } from '@/lib/server/gender'
import { CARE_INTERVAL_DAYS } from '@/constants/packages'

export const runtime = 'nodejs'

const uuid = /^[0-9a-f-]{36}$/i
const DAY = 24 * 60 * 60 * 1000

/**
 * The VIP profiles (packages 2, 3 and 4) that no matchmaker has handled for two weeks. "Handled" means
 * any of: a message written to the candidate, a proposal (match) a matchmaker opened for them, or the
 * "handled" button. A profile that just got its package starts the clock from that day, so nobody is
 * flagged the moment they upgrade. The administrator sees all of them; a matchmaker sees the ones
 * assigned to them and the ones nobody is assigned to.
 */
export async function GET(req: NextRequest) {
  const s = await staffFrom(req)
  if ('error' in s) return s.error
  const { admin, mm } = s

  const { data: vip, error } = await admin
    .from('profiles')
    .select('id, first_name, last_name, gender, package, matchmaker_id, created_at, package_changed_at, last_care_at')
    .gte('package', 2)
  // The packages migration was not run yet: there is nothing to remind about.
  if (error) return NextResponse.json({ due: [], intervalDays: CARE_INTERVAL_DAYS })

  const mine = (vip ?? []).filter((p: any) => mm.is_admin || !p.matchmaker_id || p.matchmaker_id === mm.id)
  if (mine.length === 0) return NextResponse.json({ due: [], intervalDays: CARE_INTERVAL_DAYS })
  const ids: string[] = mine.map((p: any) => p.id)

  // profile -> the candidate's login
  const userOf = new Map<string, string>()
  for (const table of ['male_registrations', 'female_registrations']) {
    const { data } = await admin.from(table).select('profile_id, user_id').in('profile_id', ids)
    for (const r of data ?? []) if (r.user_id) userOf.set(r.profile_id, r.user_id)
  }

  const last = new Map<string, number>()
  const bump = (id: string, iso: string | null | undefined) => {
    const t = iso ? new Date(iso).getTime() : 0
    if (t && t > (last.get(id) ?? 0)) last.set(id, t)
  }

  // messages written to the candidate by a matchmaker
  const users = Array.from(new Set(userOf.values()))
  if (users.length) {
    const { data: msgs } = await admin
      .from('candidate_messages')
      .select('candidate_user_id, created_at')
      .eq('from_candidate', false)
      .in('candidate_user_id', users)
    const profileOfUser = new Map<string, string[]>()
    for (const [pid, uid] of Array.from(userOf.entries())) profileOfUser.set(uid, [...(profileOfUser.get(uid) ?? []), pid])
    for (const m of msgs ?? []) for (const pid of profileOfUser.get(m.candidate_user_id) ?? []) bump(pid, m.created_at)
  }

  // proposals a matchmaker opened for them
  const { data: matches } = await admin
    .from('matches')
    .select('female_id, male_id, matchmaker_id, created_at')
    .or(`female_id.in.(${ids.join(',')}),male_id.in.(${ids.join(',')})`)
    .not('matchmaker_id', 'is', null)
  const idSet = new Set(ids)
  for (const m of matches ?? []) {
    if (idSet.has(m.female_id)) bump(m.female_id, m.created_at)
    if (idSet.has(m.male_id)) bump(m.male_id, m.created_at)
  }

  const now = Date.now()
  const due: any[] = []
  for (const p of mine) {
    bump(p.id, p.last_care_at)
    bump(p.id, p.package_changed_at ?? p.created_at)
    const since = Math.floor((now - (last.get(p.id) ?? now)) / DAY)
    if (since < CARE_INTERVAL_DAYS) continue
    due.push({
      profileId: p.id,
      name: `${p.first_name ?? ''} ${p.last_name ?? ''}`.trim(),
      firstName: p.first_name ?? '',
      gender: p.gender,
      package: p.package,
      daysSince: since,
      canMessage: userOf.has(p.id),
    })
  }
  // Longest wait first, diamond before the rest when the wait is the same.
  due.sort((a, b) => b.daysSince - a.daysSince || b.package - a.package)
  return NextResponse.json({ due, intervalDays: CARE_INTERVAL_DAYS })
}

/**
 * Acts on a reminder. Body: { profileId, action: 'checkin' | 'handled', body? }.
 *  - checkin: writes the check-in message to the candidate (the same channel as every other message
 *    from a matchmaker) and starts a new two-week count.
 *  - handled: the matchmaker took care of it another way (a phone call, for example).
 */
export async function POST(req: NextRequest) {
  const s = await staffFrom(req)
  if ('error' in s) return s.error
  const { admin, mm } = s
  let body: { profileId?: string; action?: string; body?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  const profileId = String(body.profileId ?? '')
  if (!uuid.test(profileId) || (body.action !== 'checkin' && body.action !== 'handled')) {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  const { data: profile } = await admin.from('profiles').select('id').eq('id', profileId).maybeSingle()
  if (!profile) return NextResponse.json({ message: 'המועמד לא נמצא.' }, { status: 404 })

  if (body.action === 'checkin') {
    const text = clean(body.body)
    if (!text) return NextResponse.json({ message: 'נא לכתוב הודעה.' }, { status: 422 })
    const c = await candidateOfProfile(admin, profileId)
    if (!c) return NextResponse.json({ message: 'אין למועמד חשבון באתר, אפשר לסמן שטופל אחרי שיחת טלפון.' }, { status: 404 })
    const { error } = await admin
      .from('candidate_messages')
      .insert({ candidate_user_id: c.userId, matchmaker_id: mm.id, from_candidate: false, body: text })
    if (error) {
      console.error('care check-in failed:', error.message)
      return NextResponse.json({ message: 'השליחה נכשלה. נסו שוב.' }, { status: 502 })
    }
    await notifyCandidateOfMessage(c, `${mm.first_name ?? ''} ${mm.last_name ?? ''}`.trim(), await matchmakerGender(admin, mm.email))
  }

  await admin.from('profiles').update({ last_care_at: new Date().toISOString() }).eq('id', profileId)
  return NextResponse.json({ ok: true })
}
