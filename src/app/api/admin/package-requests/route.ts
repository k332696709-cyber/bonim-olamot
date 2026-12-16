/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { staffFrom } from '@/lib/server/messages'
import { packageLevel } from '@/constants/packages'

export const runtime = 'nodejs'

/**
 * The packages candidates asked for and are waiting for approval. Administrator only. A request whose
 * candidate has not finished the questionnaire has no profile yet, so it cannot be approved until then.
 */
export async function GET(req: NextRequest) {
  const s = await staffFrom(req)
  if ('error' in s) return s.error
  const { admin, mm } = s
  if (!mm.is_admin) return NextResponse.json({ requests: [] })

  const { data: rows, error } = await admin.from('package_requests').select('user_id, level, created_at').order('created_at', { ascending: true })
  if (error || !rows?.length) return NextResponse.json({ requests: [] })

  const requests: any[] = []
  for (const r of rows) {
    let name = ''
    let profileId: string | null = null
    for (const table of ['male_registrations', 'female_registrations']) {
      const { data } = await admin.from(table).select('profile_id, answers').eq('user_id', r.user_id).maybeSingle()
      if (data) {
        profileId = data.profile_id ?? null
        name = `${data.answers?.fullName ?? ''} ${data.answers?.lastName ?? ''}`.trim()
        break
      }
    }
    let current = 1
    if (profileId) {
      const { data } = await admin.from('profiles').select('package').eq('id', profileId).maybeSingle()
      current = packageLevel(data?.package)
    }
    requests.push({ userId: r.user_id, level: packageLevel(r.level), current, name, profileId, at: r.created_at })
  }
  return NextResponse.json({ requests })
}

/** Body: { userId, action: 'approve' | 'dismiss' }. Approving gives the profile the package that was asked for. */
export async function POST(req: NextRequest) {
  const s = await staffFrom(req)
  if ('error' in s) return s.error
  const { admin, mm } = s
  if (!mm.is_admin) return NextResponse.json({ message: 'אין הרשאה.' }, { status: 403 })

  let body: { userId?: string; action?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  const userId = String(body.userId ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(userId) || (body.action !== 'approve' && body.action !== 'dismiss')) {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }

  if (body.action === 'approve') {
    const { data: reqRow } = await admin.from('package_requests').select('level').eq('user_id', userId).maybeSingle()
    if (!reqRow) return NextResponse.json({ message: 'הבקשה כבר טופלה.' }, { status: 404 })
    let profileId: string | null = null
    for (const table of ['male_registrations', 'female_registrations']) {
      const { data } = await admin.from(table).select('profile_id').eq('user_id', userId).maybeSingle()
      if (data) { profileId = data.profile_id ?? null; break }
    }
    if (!profileId) return NextResponse.json({ message: 'המועמד/ת עוד לא השלימו את השאלון, ולכן אין פרופיל.' }, { status: 409 })
    const { error } = await admin
      .from('profiles')
      .update({ package: packageLevel(reqRow.level), package_changed_at: new Date().toISOString() })
      .eq('id', profileId)
    if (error) {
      console.error('approve package failed:', error.message)
      return NextResponse.json({ message: 'השמירה נכשלה.' }, { status: 502 })
    }
  }

  await admin.from('package_requests').delete().eq('user_id', userId)
  return NextResponse.json({ ok: true })
}
