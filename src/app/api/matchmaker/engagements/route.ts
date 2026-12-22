import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { israelToday } from '@/lib/server/israelDate'

export const runtime = 'nodejs'

async function staff(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return { error: NextResponse.json({ message: 'הפעולה אינה זמינה כרגע.' }, { status: 503 }) }
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return { error: NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 }) }
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } }) as any
  const { data: caller } = await admin.auth.getUser(token)
  if (!caller?.user) return { error: NextResponse.json({ message: 'נדרשת התחברות.' }, { status: 401 }) }
  const { data: mm } = await admin.from('matchmakers').select('id, is_admin').eq('user_id', caller.user.id).maybeSingle()
  if (!mm) return { error: NextResponse.json({ message: 'הפעולה פתוחה לשדכנים בלבד.' }, { status: 403 }) }
  return { admin, mm }
}

/** All announcements for the dashboard: the ones waiting for approval first, with who sent each (staff only). */
export async function GET(req: NextRequest) {
  const s = await staff(req)
  if ('error' in s) return s.error
  const { data } = await s.admin.from('engagements').select('*').order('created_at', { ascending: false }).limit(100)
  const list: any[] = data ?? []
  const { data: subs } = list.length
    ? await s.admin.from('engagement_submitters').select('engagement_id, name, contact, relation').in('engagement_id', list.map((r) => r.id))
    : { data: [] }
  const subOf = new Map<string, any>((subs ?? []).map((x: any) => [x.engagement_id, x]))
  const rows = list
    .map((r) => ({ ...r, submitter: subOf.get(r.id) ?? null }))
    .sort((a: any, b: any) => Number(b.status === 'pending') - Number(a.status === 'pending'))
  return NextResponse.json({ engagements: rows, isAdmin: !!s.mm.is_admin })
}

const EDITABLE = ['groom_name', 'groom_father', 'groom_community', 'groom_city', 'bride_name', 'bride_father', 'bride_community', 'bride_city']

/**
 * Check, approve, hide, edit or delete one announcement. Body: { id, status?, verified?, delete?, fields? }.
 *  - verified: true  = a staff member checked it with the couple (any matchmaker or the administrator).
 *  - status: 'published' = the administrator's approval; it needs the check, and a date that is not in the future.
 *  - changing the names or details clears the check (and takes a published one down), because what the couple
 *    agreed to is no longer what is written.
 */
export async function PATCH(req: NextRequest) {
  const s = await staff(req)
  if ('error' in s) return s.error
  let body: { id?: string; status?: string; verified?: boolean; delete?: boolean; fields?: Record<string, unknown> }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  const id = String(body.id ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })

  if (body.delete) {
    const { error } = await s.admin.from('engagements').delete().eq('id', id)
    if (error) return NextResponse.json({ message: 'המחיקה נכשלה.' }, { status: 502 })
    return NextResponse.json({ ok: true })
  }

  const { data: current } = await s.admin.from('engagements').select('id, status, engaged_on, verified_at').eq('id', id).maybeSingle()
  if (!current) return NextResponse.json({ message: 'המודעה לא נמצאה.' }, { status: 404 })

  const update: Record<string, unknown> = {}
  if (body.status === 'pending' || body.status === 'published' || body.status === 'hidden') update.status = body.status
  if (body.verified === true) { update.verified_at = new Date().toISOString(); update.verified_by = s.mm.id }
  if (body.verified === false) { update.verified_at = null; update.verified_by = null }
  for (const k of EDITABLE) {
    if (!body.fields || !(k in body.fields)) continue
    const v = String(body.fields[k] ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, 80)
    // The two names are required; the other details may be emptied.
    if (k.endsWith('_name')) { if (v) update[k] = v } else update[k] = v || null
  }
  if (Object.keys(update).length === 0) return NextResponse.json({ message: 'אין מה לעדכן.' }, { status: 400 })

  // A change to the details clears the check, and takes a published announcement back to waiting.
  const edited = EDITABLE.some((k) => k in update)
  if (edited && body.verified === undefined) {
    update.verified_at = null; update.verified_by = null
    if (current.status === 'published' && update.status === undefined) update.status = 'pending'
  }

  if (update.status === 'published') {
    if (!s.mm.is_admin) return NextResponse.json({ message: 'פרסום מודעה מחייב אישור של מנהל האתר.' }, { status: 403 })
    const willBeVerified = 'verified_at' in update ? update.verified_at !== null : current.verified_at !== null
    if (!willBeVerified) return NextResponse.json({ message: 'לפני הפרסום צריך לבדוק עם בני הזוג ולסמן שנבדק.' }, { status: 409 })
    if (String(current.engaged_on) > israelToday()) return NextResponse.json({ message: 'תאריך האירוסין עדיין בעתיד, ולכן אי אפשר לפרסם.' }, { status: 409 })
  }
  const { error } = await s.admin.from('engagements').update(update).eq('id', id)
  if (error) return NextResponse.json({ message: 'העדכון נכשל.' }, { status: 502 })
  return NextResponse.json({ ok: true })
}
