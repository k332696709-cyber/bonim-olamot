/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { findRegistration } from '@/lib/server/photos'
import { packageLevel } from '@/constants/packages'

export const runtime = 'nodejs'

async function whoIs(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return { error: NextResponse.json({ message: 'הפעולה אינה זמינה כרגע.' }, { status: 503 }) }
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return { error: NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 }) }
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } }) as any
  const { data: caller } = await admin.auth.getUser(token)
  if (!caller?.user) return { error: NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 }) }
  const found = await findRegistration(admin, caller.user.id)
  if (!found) return { error: NextResponse.json({ message: 'לא נמצאה הרשמה.' }, { status: 404 }) }
  return { admin, userId: caller.user.id as string, profileId: (found.reg.profile_id ?? null) as string | null }
}

/** The candidate's current package, and the package they asked for that is waiting for approval. */
export async function GET(req: NextRequest) {
  const w = await whoIs(req)
  if ('error' in w) return w.error

  let current = 1
  if (w.profileId) {
    const { data } = await w.admin.from('profiles').select('package').eq('id', w.profileId).maybeSingle()
    current = packageLevel(data?.package)
  }
  const { data: reqRow } = await w.admin.from('package_requests').select('level').eq('user_id', w.userId).maybeSingle()
  return NextResponse.json({ current, requested: reqRow?.level ? packageLevel(reqRow.level) : null })
}

/**
 * The candidate picks a package. Body: { level: 1 | 2 | 3 | 4 }.
 *  - 1 cancels an open request (the free package is always theirs).
 *  - 2, 3 or 4 opens a request, only for a package above the current one. The administrator approves it.
 */
export async function POST(req: NextRequest) {
  const w = await whoIs(req)
  if ('error' in w) return w.error
  let body: { level?: number }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  const level = Number(body.level)
  if (![1, 2, 3, 4].includes(level)) return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })

  if (level === 1) {
    await w.admin.from('package_requests').delete().eq('user_id', w.userId)
    return NextResponse.json({ ok: true, requested: null })
  }

  let current = 1
  if (w.profileId) {
    const { data } = await w.admin.from('profiles').select('package').eq('id', w.profileId).maybeSingle()
    current = packageLevel(data?.package)
  }
  if (level <= current) return NextResponse.json({ message: 'החבילה הזו כבר כלולה בחבילה שלכם.' }, { status: 400 })

  const { error } = await w.admin
    .from('package_requests')
    .upsert({ user_id: w.userId, level, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
  if (error) {
    console.error('package request failed:', error.message)
    return NextResponse.json({ message: 'השמירה נכשלה. נסו שוב.' }, { status: 502 })
  }
  return NextResponse.json({ ok: true, requested: level })
}
