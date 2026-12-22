import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { notifyOwner } from '@/lib/server/notify'
import { verifyTurnstile, TURNSTILE_FAILED_MESSAGE } from '@/lib/server/turnstile'
import { israelToday } from '@/lib/server/israelDate'

export const runtime = 'nodejs'

const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60_000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 500) hits.clear()
  return recent.length > 4
}

const clean = (v: unknown, max: number) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max)

/**
 * Someone asks to publish an engagement announcement. It needs the sender's name, a way to reach them, how they
 * are connected to the couple, and their confirmation that the couple agreed. It is saved as "pending": nothing is
 * public until a staff member has checked it with the couple and an administrator has approved it.
 */
export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (limited(ip)) return NextResponse.json({ message: 'נשלחו הרבה בקשות. נסו שוב מאוחר יותר.' }, { status: 429 })

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }
  if (clean(body.website, 50)) return NextResponse.json({ ok: true }) // honeypot
  if (!(await verifyTurnstile(body.turnstileToken, ip))) {
    return NextResponse.json({ message: TURNSTILE_FAILED_MESSAGE }, { status: 400 })
  }

  const submitter = {
    name: clean(body.submitterName, 80),
    contact: clean(body.submitterContact, 80),
    relation: clean(body.submitterRelation, 40),
  }
  if (submitter.name.length < 2 || !submitter.relation) {
    return NextResponse.json({ message: 'יש למלא את שם השולח ואת הקשר שלו לזוג.' }, { status: 422 })
  }
  const digits = submitter.contact.replace(/\D/g, '')
  if (!(submitter.contact.includes('@') && submitter.contact.includes('.')) && digits.length < 9) {
    return NextResponse.json({ message: 'יש למלא טלפון או מייל תקינים, כדי שנוכל לבדוק את המודעה.' }, { status: 422 })
  }
  if (body.consent !== true) {
    return NextResponse.json({ message: 'יש לאשר שבני הזוג מסכימים לפרסום המודעה.' }, { status: 422 })
  }
  const today = israelToday()
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(body.date ?? '')) ? String(body.date) : today
  if (date > today) return NextResponse.json({ message: 'תאריך האירוסין לא יכול להיות בעתיד.' }, { status: 422 })

  const row = {
    groom_name: clean(body.groomName, 80),
    groom_father: clean(body.groomFather, 80) || null,
    groom_community: clean(body.groomCommunity, 80) || null,
    groom_city: clean(body.groomCity, 80) || null,
    bride_name: clean(body.brideName, 80),
    bride_father: clean(body.brideFather, 80) || null,
    bride_community: clean(body.brideCommunity, 80) || null,
    bride_city: clean(body.brideCity, 80) || null,
    engaged_on: date,
    status: 'pending',
    source: 'form',
    consent_confirmed_at: new Date().toISOString(),
  }
  if (!row.groom_name || !row.bride_name) return NextResponse.json({ message: 'יש למלא את שם החתן ושם הכלה.' }, { status: 422 })

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return NextResponse.json({ message: 'הפעולה אינה זמינה כרגע.' }, { status: 503 })
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } }) as any
  const { data: created, error } = await admin.from('engagements').insert(row).select('id').single()
  if (error || !created) {
    console.error('engagement insert failed:', error?.message)
    return NextResponse.json({ message: 'השליחה נכשלה. נסו שוב.' }, { status: 502 })
  }
  // The sender's details are kept apart (a table nobody can read directly); without them the request is not kept.
  const { error: subErr } = await admin.from('engagement_submitters').insert({ engagement_id: created.id, ...submitter })
  if (subErr) {
    console.error('engagement submitter insert failed:', subErr.message)
    await admin.from('engagements').delete().eq('id', created.id)
    return NextResponse.json({ message: 'השליחה נכשלה. נסו שוב.' }, { status: 502 })
  }
  await notifyOwner('בקשה לפרסום מודעת מאורסים', [`${row.groom_name} ו${row.bride_name}`, `נשלחה על ידי ${submitter.name} (${submitter.relation}).`, 'צריך לבדוק עם בני הזוג ולאשר לפני שתופיע באתר.'], '/he/matchmaker')
  return NextResponse.json({ ok: true })
}
