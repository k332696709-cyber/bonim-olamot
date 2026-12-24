'use client'

import { useState } from 'react'
import { Turnstile } from '@/components/forms/Turnstile'
import { hebrewDate } from '@/lib/registration/birthDate'
import { DatePicker } from '@/components/ui/DatePicker'

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const RELATIONS: [string, string][] = [
  ['החתן', 'The groom'], ['הכלה', 'The bride'], ['הורה של החתן או של הכלה', 'A parent of the groom or the bride'],
  ['בן או בת משפחה', 'A family member'], ['שדכן או שדכנית', 'The matchmaker'], ['אחר', 'Other'],
]

/**
 * The public form for announcing an engagement. Nothing shows on the site until a staff member has checked it with
 * the couple and an administrator approved it, so the form asks who is sending it and confirms the couple agreed.
 */
export function EngagementForm({ locale }: { locale: string }) {
  const he = locale === 'he'
  const [v, setV] = useState({
    groomName: '', groomFather: '', groomCommunity: '', groomCity: '',
    brideName: '', brideFather: '', brideCommunity: '', brideCity: '',
    date: today(), website: '',
    submitterName: '', submitterContact: '', submitterRelation: '',
  })
  const [consent, setConsent] = useState(false)
  const [token, setToken] = useState('')
  const [reset, setReset] = useState(0)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')

  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV((s) => ({ ...s, [k]: e.target.value }))
  const input = 'w-full h-12 rounded-2xl border border-forest-100 bg-white px-4 text-sm focus:outline-none focus:ring-2 focus:ring-forest-300'

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!v.groomName.trim() || !v.brideName.trim()) return setError(he ? 'יש למלא את שם החתן ושם הכלה.' : 'Please fill in both names.')
    if (v.submitterName.trim().length < 2 || !v.submitterRelation) return setError(he ? 'יש למלא את שם השולח ואת הקשר שלו לזוג.' : 'Please fill in your name and how you are connected to the couple.')
    if (!v.submitterContact.trim()) return setError(he ? 'יש למלא טלפון או מייל, כדי שנוכל לבדוק את המודעה.' : 'Please give a phone or email, so we can check the announcement.')
    if (!consent) return setError(he ? 'יש לאשר שבני הזוג מסכימים לפרסום המודעה.' : 'Please confirm that the couple agrees to the announcement.')
    if (v.date > today()) return setError(he ? 'תאריך האירוסין לא יכול להיות בעתיד.' : 'The engagement date cannot be in the future.')
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/api/engagements', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...v, consent, turnstileToken: token }),
      })
      const json = await res.json().catch(() => ({}))
      setReset((n) => n + 1)
      if (!res.ok) { setError(json?.message ?? (he ? 'השליחה נכשלה.' : 'Sending failed.')); setStatus('idle'); return }
      setStatus('sent')
    } catch {
      setError(he ? 'השליחה נכשלה. בדקו את החיבור.' : 'Sending failed. Check your connection.')
      setStatus('idle')
    }
  }

  if (status === 'sent') {
    return (
      <div className="rounded-2xl bg-white p-10 text-center">
        <p className="text-2xl font-bold text-forest-800 mb-2">{he ? 'מזל טוב! הבקשה התקבלה' : 'Mazal tov! We got your request'}</p>
        <p className="text-forest-500">{he ? 'לפני הפרסום נבדוק עם בני הזוג, והמודעה תופיע בדף הבית רק אחרי אישור מנהל האתר.' : 'Before publishing we check with the couple, and the announcement appears on the home page only after the site administrator approves it.'}</p>
      </div>
    )
  }

  const side = (title: string, k: { name: keyof typeof v; father: keyof typeof v; community: keyof typeof v; city: keyof typeof v }) => (
    <fieldset className="rounded-2xl bg-white p-6 flex flex-col gap-3">
      <legend className="sr-only">{title}</legend>
      <h2 className="text-lg font-bold text-forest-800">{title}</h2>
      <input className={input} placeholder={he ? 'שם מלא *' : 'Full name *'} value={v[k.name]} onChange={set(k.name)} maxLength={80} />
      <input className={input} placeholder={he ? 'שם האב (בהר״ר ...)' : 'Father’s name'} value={v[k.father]} onChange={set(k.father)} maxLength={80} />
      <input className={input} placeholder={he ? 'חסידות או קהילה' : 'Community'} value={v[k.community]} onChange={set(k.community)} maxLength={80} />
      <input className={input} placeholder={he ? 'עיר' : 'City'} value={v[k.city]} onChange={set(k.city)} maxLength={80} />
    </fieldset>
  )

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {side(he ? 'החתן' : 'The groom', { name: 'groomName', father: 'groomFather', community: 'groomCommunity', city: 'groomCity' })}
      {side(he ? 'הכלה' : 'The bride', { name: 'brideName', father: 'brideFather', community: 'brideCommunity', city: 'brideCity' })}

      <div className="rounded-2xl bg-white p-6 flex flex-col gap-2">
        <label htmlFor="eng-date" className="text-sm font-semibold text-forest-800">{he ? 'תאריך האירוסין' : 'Engagement date'}</label>
        <DatePicker
          id="eng-date" value={v.date}
          years={[new Date().getFullYear(), new Date().getFullYear() - 1]}
          max={today()}
          onChange={(x) => setV((s) => ({ ...s, date: x }))}
        />
        <p className="text-sm text-forest-400">{hebrewDate(v.date)}</p>
      </div>

      <fieldset className="rounded-2xl bg-white p-6 flex flex-col gap-3">
        <legend className="sr-only">{he ? 'פרטי השולח' : 'Sender details'}</legend>
        <h2 className="text-lg font-bold text-forest-800">{he ? 'פרטי השולח' : 'Who is sending this'}</h2>
        <p className="text-sm text-forest-500">{he ? 'הפרטים האלה לא יתפרסמו. הם נועדו רק כדי שנוכל לבדוק את המודעה.' : 'These details are not published. They are only so we can check the announcement.'}</p>
        <input className={input} placeholder={he ? 'השם שלך *' : 'Your name *'} value={v.submitterName} onChange={set('submitterName')} maxLength={80} autoComplete="name" />
        <input className={input} placeholder={he ? 'טלפון או מייל *' : 'Phone or email *'} value={v.submitterContact} onChange={set('submitterContact')} maxLength={80} autoComplete="tel" />
        <select
          className={input} value={v.submitterRelation} aria-label={he ? 'הקשר שלך לזוג' : 'Your connection to the couple'}
          onChange={(e) => setV((s) => ({ ...s, submitterRelation: e.target.value }))}
        >
          <option value="">{he ? 'הקשר שלך לזוג *' : 'Your connection to the couple *'}</option>
          {RELATIONS.map(([h, e]) => <option key={h} value={he ? h : e}>{he ? h : e}</option>)}
        </select>
        <label className="flex items-start gap-3 text-sm text-forest-800 cursor-pointer mt-1">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-forest-500" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>{he ? 'אני מאשר או מאשרת שהחתן והכלה הסכימו לפרסום המודעה, ושהפרטים נכונים. *' : 'I confirm that the groom and the bride agreed to this announcement and that the details are correct. *'}</span>
        </label>
      </fieldset>

      {/* Hidden field: only bots fill it. */}
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={v.website} onChange={set('website')} />

      <Turnstile onToken={setToken} resetSignal={reset} locale={locale} />
      {error && <p className="text-sm text-burgundy-600" role="alert">{error}</p>}
      <button
        type="submit" disabled={status === 'sending'}
        className="h-14 rounded-lg bg-forest-500 hover:bg-forest-600 disabled:opacity-60 text-white text-base font-bold"
      >
        {status === 'sending' ? (he ? 'שולחים...' : 'Sending…') : he ? 'שליחה לאישור' : 'Send for approval'}
      </button>
      <p className="text-xs text-forest-400 text-center">
        {he ? 'לפני הפרסום נבדוק עם בני הזוג, והמודעה מתפרסמת רק אחרי אישור מנהל האתר. פרטי השולח לא מתפרסמים.' : 'Before publishing we check with the couple, and an announcement is published only after the administrator approves it. The sender’s details are never published.'}
      </p>
    </form>
  )
}
