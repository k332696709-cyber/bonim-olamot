import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { rememberDropped } from '@/lib/server/dropped'

export const runtime = 'nodejs'

/**
 * The matchmaker handling a match (or the colleague working on it, or an administrator) takes the proposal
 * down. It is then deleted for good (the match, its fee and its conversation); only the pair is remembered,
 * so that opening the same proposal again asks "it came down before, try again?". Nobody else can touch a
 * match that is open, and there is no putting it back: a new proposal is opened instead.
 * Body: { matchId, dropped: true }.
 */
export async function PATCH(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return NextResponse.json({ message: 'הפעולה אינה זמינה כרגע.' }, { status: 503 })
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 })

  let body: { matchId?: string; dropped?: boolean }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  const matchId = String(body.matchId ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(matchId) || typeof body.dropped !== 'boolean') {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  if (body.dropped !== true) {
    return NextResponse.json({ message: 'הצעה שירדה נמחקת לגמרי. כדי לנסות שוב פותחים אותה מחדש.' }, { status: 410 })
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } }) as any
  const { data: caller } = await admin.auth.getUser(token)
  if (!caller?.user) return NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 })
  const { data: mm } = await admin.from('matchmakers').select('id, is_admin').eq('user_id', caller.user.id).maybeSingle()
  if (!mm) return NextResponse.json({ message: 'הפעולה פתוחה לשדכנים בלבד.' }, { status: 403 })

  const { data: match } = await admin
    .from('matches').select('id, female_id, male_id, stage, matchmaker_id, co_matchmaker_id').eq('id', matchId).maybeSingle()
  if (!match) return NextResponse.json({ message: 'השידוך לא נמצא.' }, { status: 404 })
  const mine = match.matchmaker_id === mm.id || match.co_matchmaker_id === mm.id
  if (!mm.is_admin && !mine) return NextResponse.json({ message: 'השידוך הזה מטופל על ידי שדכן אחר או שדכנית אחרת.' }, { status: 403 })

  // A match that came from a matchmaker's private pool: when it comes down, the person goes back to that
  // private pool (their profile and the match are removed from the site).
  const { data: fromPool } = await admin.from('matchmaker_pool').select('id, profile_id').eq('match_id', matchId).maybeSingle()
  if (fromPool) {
    await admin.from('matches').delete().eq('id', matchId)
    if (fromPool.profile_id) await admin.from('profiles').delete().eq('id', fromPool.profile_id)
    await admin.from('matchmaker_pool').update({ profile_id: null, match_id: null }).eq('id', fromPool.id)
    return NextResponse.json({ ok: true, removed: true })
  }

  // Delete first: if that fails nothing else has changed. Only then remember the pair.
  const { error } = await admin.from('matches').delete().eq('id', matchId)
  if (error) {
    console.error('match delete failed:', error.message)
    return NextResponse.json({ message: 'המחיקה נכשלה. נסו שוב.' }, { status: 502 })
  }
  await rememberDropped(admin, match, mm.id)
  return NextResponse.json({ ok: true, removed: true })
}
