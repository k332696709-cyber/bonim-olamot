import { NextRequest, NextResponse } from 'next/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { registerFields, isFieldVisible, MAX_PHOTO_BYTES, MAX_PHOTOS, validateField, type RegistrationForm } from '@/constants/registrationForms'
import { notifyOwner } from '@/lib/server/notify'
import { findRegistration } from '@/lib/server/photos'
import { withDerivedAge } from '@/lib/registration/birthDate'
import { HASIDIC } from '@/constants/communityLists'
import { packageLevel } from '@/constants/packages'

const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60_000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 500) hits.clear()
  return recent.length > 10
}

/**
 * Validates a Tally-style registration, creates the candidate's login (email + the password
 * they chose) and stores answers + photo in Supabase. The candidate sees only their own
 * registration; the full profile only after the administrator approves it.
 */
export async function handleRegistration(req: NextRequest, form: RegistrationForm) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (limited(ip)) {
    return NextResponse.json({ message: 'נשלחו הרבה הרשמות. נסו שוב מאוחר יותר.' }, { status: 429 })
  }

  let fd: FormData
  try {
    fd = await req.formData()
  } catch {
    return NextResponse.json({ message: 'בקשה לא תקינה.' }, { status: 400 })
  }

  const answers: Record<string, string> = {}
  const fields: Record<string, string> = {}
  // Only the short registration is asked here; the questionnaire follows after sign-in.
  const asked = registerFields(form)
  for (const f of asked) {
    if (f.type === 'file') continue
    answers[f.id] = String(fd.get(f.id) ?? '').trim()
  }
  for (const f of asked) {
    if (f.type === 'file') continue
    // A question that does not apply (for example the number of children of a single person) is skipped.
    if (!isFieldVisible(f, answers)) { answers[f.id] = ''; continue }
    const err = validateField(f, answers[f.id])
    if (err) fields[f.id] = err
  }

  // Age comes from the birth date; the Hasidic court only counts for Hasidic candidates.
  withDerivedAge(answers)
  if (!(answers.community ?? '').includes(HASIDIC)) answers.hasidut = ''

  if (String(fd.get('consent') ?? '') !== '1') fields.consent = 'יש לאשר את ההסכמה'

  // The package chosen before registering (1 = free). Anything else is treated as the free package.
  const packageChoice = packageLevel(fd.get('package'))

  // A person who first signed in with Google sends their access token instead of choosing a password.
  const bearer = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? ''
  const password = String(fd.get('password') ?? '')
  if (!bearer && (password.length < 10 || password.length > 72)) fields.password = 'הסיסמה חייבת להכיל לפחות 10 תווים'

  const photos = fd.getAll('photo').filter((x): x is File => x instanceof File && x.size > 0)
  if (photos.length === 0) fields.photo = 'שדה חובה'
  else if (photos.length > MAX_PHOTOS) fields.photo = `אפשר להעלות עד ${MAX_PHOTOS} תמונות`
  else if (photos.some((x) => !x.type.startsWith('image/'))) fields.photo = 'יש לבחור קבצי תמונה'
  else if (photos.some((x) => x.size > MAX_PHOTO_BYTES)) fields.photo = 'קובץ גדול מדי (עד 10 מגה-בייט לתמונה)'

  if (Object.keys(fields).length > 0) {
    return NextResponse.json({ message: 'יש שדות שדורשים תיקון.', fields }, { status: 422 })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || !serviceKey) {
    console.error('registration: Supabase is not fully configured (service role missing?)')
    return NextResponse.json({ message: 'השירות אינו זמין כרגע. נסו שוב מאוחר יותר.' }, { status: 503 })
  }

  const table = `${form.gender}_registrations`
  const admin = createAdminClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const email = answers.email.toLowerCase()
  let userId: string | null = null
  // Only a login created here is removed again if something fails; a Google login was there before.
  let createdHere = false
  const dropUser = async () => {
    if (createdHere && userId) await admin.auth.admin.deleteUser(userId).catch(() => {})
  }

  try {
    if (bearer) {
      // 1a. Signed in with Google: use that login (no password), and register it only once.
      const { data: gu } = await admin.auth.getUser(bearer)
      const user = gu?.user
      if (!user) return NextResponse.json({ message: 'ההתחברות עם גוגל פגה. התחברו שוב ונסו שוב.' }, { status: 401 })
      if (!(user.identities ?? []).some((i) => i.provider === 'google') || !user.email) {
        return NextResponse.json({ message: 'ההתחברות לא תקינה.' }, { status: 403 })
      }
      if (await findRegistration(admin, user.id)) {
        return NextResponse.json({ message: 'כבר קיימת הרשמה לחשבון הזה. אפשר להיכנס דרך "כניסה".' }, { status: 409 })
      }
      userId = user.id
      answers.email = user.email.toLowerCase()
    }
  } catch (e) {
    console.error('registration: google login check failed', e)
    return NextResponse.json({ message: 'אירעה שגיאה. נסו שוב.' }, { status: 500 })
  }

  try {
    // 1. The candidate's login.
    const { data: created, error: userErr } = bearer ? { data: { user: { id: userId as string } }, error: null } : await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { role_requested: 'candidate', gender: form.gender },
    })
    if (userErr || !created?.user) {
      const exists = /already|registered|exists/i.test(userErr?.message ?? '')
      if (!exists) console.error('registration: createUser failed', userErr?.message)
      return NextResponse.json(
        exists
          ? { message: 'כבר קיים חשבון עם כתובת המייל הזו. אפשר להיכנס דרך "כניסה".', fields: { email: 'כתובת המייל כבר רשומה' } }
          : { message: 'יצירת החשבון נכשלה. נסו שוב.' },
        { status: exists ? 409 : 502 },
      )
    }
    userId = created.user.id
    createdHere = !bearer

    // 2. Photos + registration row.
    // The service role writes the photos: the public (anon) role can no longer upload to the bucket.
    const supabase = admin
    const paths: string[] = []
    for (const file of photos) {
      const ext = (file.name.split('.').pop() ?? 'jpg').replace(/[^a-z0-9]/gi, '').slice(0, 5) || 'jpg'
      const p = `${form.gender}/${Date.now()}-${crypto.randomUUID()}.${ext}`
      const { error: upErr } = await supabase.storage
        .from('registration-photos')
        .upload(p, Buffer.from(await file.arrayBuffer()), { contentType: file.type, upsert: false })
      if (upErr) {
        console.error('registration photo upload failed:', upErr.message)
        if (paths.length) await supabase.storage.from('registration-photos').remove(paths)
        await dropUser()
        return NextResponse.json({ message: 'העלאת התמונה נכשלה. נסו שוב.' }, { status: 502 })
      }
      paths.push(p)
    }

    // These tables are not in the generated Database types.
    const stored = { ...answers, consentAt: new Date().toISOString(), consentVersion: '2026-11' }
    // Service role: the public (anon) role has no SELECT policy, so INSERT ... RETURNING fails under RLS.
    const { data: reg, error } = await (admin as any)
      .from(table)
      .insert({ answers: stored, photo_path: paths[0], extra_photo_paths: paths.slice(1), user_id: userId })
      .select('id')
      .single()
    if (error || !reg) {
      console.error(`${table} insert failed:`, error?.message)
      await supabase.storage.from('registration-photos').remove(paths)
      await dropUser()
      return NextResponse.json({ message: 'שמירת השאלון נכשלה. נסו שוב.' }, { status: 502 })
    }

    // One row per photo, each reviewed on its own by the administrator.
    const { error: phErr } = await (admin as any).from('candidate_photos').insert(
      paths.map((path, position) => ({ user_id: userId, gender: form.gender, position, path, status: 'pending', is_main: position === 0 })),
    )
    if (phErr) {
      console.error('registration: candidate_photos insert failed', phErr.message)
      await (admin as any).from(table).delete().eq('id', reg.id)
      await admin.storage.from('registration-photos').remove(paths)
      await dropUser()
      return NextResponse.json({ message: 'שמירת התמונות נכשלה. נסו שוב.' }, { status: 502 })
    }

    // The profile is NOT created yet: matchmakers see the candidate only once the questionnaire that
    // follows is 100% complete (see /api/candidate/questionnaire).

    // The package picked on the screen before the registration. The free package needs nothing; 2, 3 and 4
    // open a request that the administrator approves once the payment is arranged. A failure here never
    // fails the registration itself.
    if (packageChoice >= 2) {
      const { error: pkgErr } = await (admin as any).from('package_requests').upsert({ user_id: userId, level: packageChoice }, { onConflict: 'user_id' })
      if (pkgErr) console.error('registration: package request failed', pkgErr.message)
    }

    // Tell the owner (first name, age and city only; the details are in the admin area).
    await notifyOwner(
      form.gender === 'male' ? 'הרשמה חדשה: מיועד (השאלון עוד לא הושלם)' : 'הרשמה חדשה: מיועדת (השאלון עוד לא הושלם)',
      [`שם: ${answers.fullName ?? ''}`, `גיל: ${answers.age ?? ''}`, `עיר: ${answers.city ?? ''}`, `חבילה שנבחרה: ${packageChoice}`, `מספר תמונות: ${paths.length}`],
      '/he/matchmaker/registrations',
    )

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error(`${table} error:`, e)
    await dropUser()
    return NextResponse.json({ message: 'אירעה שגיאה. נסו שוב.' }, { status: 500 })
  }
}
