/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { mapProfileRow } from '@/lib/supabase/mapProfile'
import { buildProposals, type AnyProfile } from '@/lib/matchmaking/assistant'
import { requirementViolations, type Side } from '@/lib/matchmaking/requirements'
import { busyProfiles } from '@/lib/server/matches'

export const runtime = 'nodejs'

/**
 * The match engine on a candidate's page: the people on the other side ranked by compatibility, each with
 * what in the match goes against something either of them wrote (shown in red). Matchmakers see everyone,
 * whatever the percentage. A candidate in the middle of a match gets no list: nothing can be opened for them.
 */
export async function GET(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return NextResponse.json({ message: 'הפעולה אינה זמינה כרגע.' }, { status: 503 })
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 })
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } }) as any
  const { data: caller } = await admin.auth.getUser(token)
  if (!caller?.user) return NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 })
  const { data: mm } = await admin.from('matchmakers').select('id').eq('user_id', caller.user.id).maybeSingle()
  if (!mm) return NextResponse.json({ message: 'הפעולה פתוחה לשדכנים בלבד.' }, { status: 403 })

  const profileId = new URL(req.url).searchParams.get('profileId') ?? ''
  if (!/^[0-9a-f-]{36}$/i.test(profileId)) return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })

  const { data: meRow } = await admin.from('profiles').select('*').eq('id', profileId).maybeSingle()
  if (!meRow) return NextResponse.json({ message: 'הפרופיל לא נמצא.' }, { status: 404 })

  if ((await busyProfiles(admin, [profileId])).size > 0) return NextResponse.json({ busy: true, matches: [] })

  const myTable = meRow.gender === 'male' ? 'male_registrations' : 'female_registrations'
  const otherTable = meRow.gender === 'male' ? 'female_registrations' : 'male_registrations'
  const otherGender = meRow.gender === 'male' ? 'female' : 'male'

  const { data: myReg } = await admin.from(myTable).select('answers').eq('profile_id', profileId).maybeSingle()
  const myAnswers: Record<string, string> = myReg?.answers ?? {}

  const { data: rows } = await admin.from('profiles').select('*').eq('gender', otherGender)
  const busy = await busyProfiles(admin, (rows ?? []).map((r: any) => r.id))
  const free = (rows ?? []).filter((r: any) => !busy.has(r.id))
  const ids = free.map((r: any) => r.id)
  const { data: regs } = ids.length ? await admin.from(otherTable).select('profile_id, answers').in('profile_id', ids) : { data: [] }
  const regOf = new Map<string, Record<string, string>>((regs ?? []).map((r: any) => [r.profile_id, r.answers ?? {}]))

  const me = mapProfileRow(meRow) as AnyProfile
  const meSide: Side = {
    gender: meRow.gender, age: Number(meRow.age) || 0, city: meRow.city ?? '',
    text: [meRow.community, myAnswers.edah, myAnswers.community, myAnswers.hasidut].filter(Boolean).join(' '),
    answers: myAnswers,
  }

  const matches: any[] = []
  for (const r of free) {
    try {
      const a = regOf.get(r.id) ?? {}
      const [p] = buildProposals(me, [mapProfileRow(r) as AnyProfile])
      if (!p) continue
      const otherSide: Side = {
        gender: otherGender, age: Number(r.age) || 0, city: r.city ?? '',
        text: [r.community, a.edah, a.community, a.hasidut].filter(Boolean).join(' '),
        answers: a,
      }
      matches.push({
        id: r.id,
        name: `${r.first_name ?? ''} ${r.last_name ?? ''}`.trim(),
        age: Number(r.age) || null,
        city: r.city ?? '',
        community: r.community ?? '',
        style: r.style ?? '',
        score: p.score,
        highlights: p.highlightsHe,
        conflicts: p.conflictsHe,
        violations: requirementViolations(meSide, otherSide),
      })
    } catch { /* a profile the engine cannot read is skipped */ }
  }
  matches.sort((a, b) => b.score - a.score)
  return NextResponse.json({ busy: false, matches: matches.slice(0, 30) })
}
