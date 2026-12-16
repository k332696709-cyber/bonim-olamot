/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { candidateOfProfile, staffFrom } from '@/lib/server/messages'

export const runtime = 'nodejs'

/**
 * Sets the package of a candidate (1 = free, 2 and 3 = VIP, 4 = diamond). Administrator only. Body:
 * { profileId, level }. There is no payment yet, so the administrator sets the level by hand.
 */
export async function POST(req: NextRequest) {
  const s = await staffFrom(req)
  if ('error' in s) return s.error
  const { admin, mm } = s
  if (!mm.is_admin) return NextResponse.json({ message: 'אין הרשאה.' }, { status: 403 })

  let body: { profileId?: string; level?: number }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  const profileId = String(body.profileId ?? '')
  const level = Number(body.level)
  if (!/^[0-9a-f-]{36}$/i.test(profileId) || ![1, 2, 3, 4].includes(level)) {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }

  const { error } = await admin
    .from('profiles')
    .update({ package: level, package_changed_at: new Date().toISOString() })
    .eq('id', profileId)
  if (error) {
    console.error('set package failed:', error.message)
    return NextResponse.json({ message: 'השמירה נכשלה. ייתכן שעדיין לא הורצה ההרחבה של בסיס הנתונים לחבילות (035).' }, { status: 502 })
  }
  // The administrator set the package by hand: a request the candidate had open is now settled.
  const c = await candidateOfProfile(admin, profileId)
  if (c) await admin.from('package_requests').delete().eq('user_id', c.userId)
  return NextResponse.json({ ok: true })
}
