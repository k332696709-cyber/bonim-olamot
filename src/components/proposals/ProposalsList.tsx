'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ProposalDetailModal } from '@/components/smart-match/ProposalDetailModal'
import { DateIdeasModal } from '@/components/smart-match/DateIdeasModal'
import {
  MALE_STYLE_OPTIONS, FEMALE_STYLE_OPTIONS, TRAIT_OPTIONS_MALE, TRAIT_OPTIONS_FEMALE,
} from '@/constants/formOptions'
import { applyPrefs, describePrefs, isMale, type AnyProfile, type Prefs, type Proposal } from '@/lib/matchmaking/assistant'
import { loadPrefs, savePrefs } from '@/lib/matchmaking/prefsStore'
import { PASS_REASONS, passReasonLabel } from '@/constants/passReasons'
import { VipBadge } from '@/components/ui/VipBadge'

type Status = 'interested' | 'mutual' | 'passed'
type LiveProposal = Proposal & { state: 'none' | Status; busy?: boolean }

const label = (opts: { value: string; he: string; en: string }[], v: string, he: boolean) => {
  const o = opts.find((x) => x.value === v)
  return o ? (he ? o.he : o.en) : v
}

/**
 * The candidate's suggestions, shown right in the personal area. The smart assistant only refines
 * them (its filters are kept in the browser and applied here).
 */
export function ProposalsList({ locale, me }: { locale: string; me: AnyProfile }) {
  const he = locale === 'he'
  const [prefs, setPrefs] = useState<Prefs>({})
  const [status, setStatus] = useState<Record<string, Status>>({})
  const [all, setAll] = useState<LiveProposal[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [datesId, setDatesId] = useState<string | null>(null)
  const [passFor, setPassFor] = useState<Proposal | null>(null)
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [learned, setLearned] = useState<string[]>([])
  const [interestedInMe, setInterestedInMe] = useState(0)
  const [meBusy, setMeBusy] = useState(false)

  useEffect(() => { setPrefs(loadPrefs()) }, [])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const { data } = await createClient().auth.getSession()
        const res = await fetch('/api/candidate/proposals', { headers: { Authorization: `Bearer ${data.session?.access_token ?? ''}` } })
        if (!res.ok) throw new Error('bad')
        const json = await res.json()
        if (!alive) return
        const list: LiveProposal[] = json.proposals ?? []
        setAll(list)
        setLearned(json.learned ?? [])
        setInterestedInMe(json.interestedInMe ?? 0)
        setMeBusy(!!json.meBusy)
        const st: Record<string, Status> = {}
        for (const p of list) if (p.state !== 'none') st[p.id] = p.state
        setStatus(st)
      } catch {
        if (alive) setLoadError(true)
      }
    })()
    return () => { alive = false }
  }, [])

  const list = all ?? []
  const shown = useMemo(() => applyPrefs(list, prefs, me), [list, prefs, me])
  const visible = shown.filter((p) => status[p.id] !== 'passed')
  const waiting = visible.filter((p) => !status[p.id]).length

  const record = async (p: Proposal, kind: 'interested' | 'passed', why?: { reason: string; note: string }) => {
    const before = status[p.id]
    setStatus((s) => ({ ...s, [p.id]: kind }))
    try {
      const { data } = await createClient().auth.getSession()
      const res = await fetch('/api/candidate/interest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
        body: JSON.stringify({ to: p.id, kind, ...(why ?? {}) }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error('bad')
      setStatus((s) => ({ ...s, [p.id]: json.state }))
    } catch {
      setStatus((s) => {
        const next = { ...s }
        if (before) next[p.id] = before
        else delete next[p.id]
        return next
      })
    }
  }

  // The viewer's gender: texts addressed to them use the matching forms.
  const vg: 'male' | 'female' = isMale(me) ? 'male' : 'female'
  const styleOpts = isMale(me) ? FEMALE_STYLE_OPTIONS : MALE_STYLE_OPTIONS
  const traitOpts = isMale(me) ? TRAIT_OPTIONS_FEMALE : TRAIT_OPTIONS_MALE
  const filterText = describePrefs(prefs, he)

  return (
    <section id="proposals" className="flex flex-col gap-5 scroll-mt-24">
      {openId && <ProposalDetailModal id={openId} he={he} onClose={() => setOpenId(null)} />}
      {datesId && <DateIdeasModal id={datesId} he={he} onClose={() => setDatesId(null)} />}
      {passFor && (
        <div className="fixed inset-0 z-[90] bg-black/60 flex items-end sm:items-center justify-center" onClick={() => setPassFor(null)} dir={he ? 'rtl' : 'ltr'}>
          <div role="dialog" aria-modal="true" className="bg-white w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-none sm:rounded-3xl p-6 flex flex-col gap-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-forest-800">{he ? 'למה זה לא מתאים?' : 'Why is this not a fit?'}</h3>
            <p className="text-sm text-forest-500">
              {he ? 'חובה לבחור סיבה. כך העוזר החכם ילמד להציע לך הצעות מתאימות יותר. הסיבה לא נחשפת לצד השני.' : 'Please choose a reason. It helps the assistant suggest better matches. It is not shown to the other side.'}
            </p>
            <div className="flex flex-col gap-2" role="radiogroup">
              {PASS_REASONS.map((r) => (
                <button
                  key={r.code} type="button" role="radio" aria-checked={reason === r.code}
                  onClick={() => setReason(r.code)}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm text-start ${reason === r.code ? 'border-forest-800 bg-forest-50 font-semibold' : 'border-forest-100 hover:border-forest-300'}`}
                >
                  <span className={`w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center ${reason === r.code ? 'border-forest-800 bg-forest-800 text-white text-xs' : 'border-forest-300'}`}>{reason === r.code ? '✓' : ''}</span>
                  {he ? passReasonLabel(r.code, r.he, passFor.gender, vg) : r.en}
                </button>
              ))}
            </div>
            {reason && (
              <textarea
                value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={2}
                placeholder={reason === 'other' ? (he ? (vg === 'female' ? 'כתבי למה (חובה)' : 'כתוב למה (חובה)') : 'Explain why (required)') : (he ? 'אפשר להוסיף פרטים (לא חובה)' : 'Add details (optional)')}
                className="rounded-2xl border border-forest-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-forest-300"
              />
            )}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                disabled={!reason || (reason === 'other' && note.trim().length < 2)}
                onClick={() => { const p = passFor; setPassFor(null); if (p) record(p, 'passed', { reason, note: note.trim() }) }}
                className="flex-1 h-12 rounded-lg bg-forest-500 hover:bg-forest-600 disabled:opacity-40 text-white font-bold text-base"
              >
                {he ? 'שליחה' : 'Send'}
              </button>
              <button type="button" onClick={() => setPassFor(null)} className="h-12 px-6 rounded-lg border border-forest-200 text-forest-600 hover:bg-forest-50 text-base font-bold shadow-sm">
                {he ? 'ביטול' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-3xl bg-forest-800 text-white px-6 py-6 sm:px-8 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <p className="text-sm font-semibold text-ember-400 mb-1">{he ? 'ההצעות שלי' : 'MY SUGGESTIONS'}</p>
          <h2 className="text-2xl font-bold">
            {all === null && !loadError
              ? (he ? 'מחפשים הצעות...' : 'Looking for suggestions…')
              : visible.length === 0
                ? (he ? 'עדיין אין הצעות' : 'No suggestions yet')
                : he
                  ? `יש לך ${visible.length} ${visible.length === 1 ? 'הצעה' : 'הצעות'}`
                  : `You have ${visible.length} suggestion${visible.length === 1 ? '' : 's'}`}
          </h2>
          {visible.length > 0 && (
            <p className="text-sm text-forest-100 mt-1">
              {waiting > 0
                ? (he ? `${waiting} ממתינות לתשובה שלך.` : `${waiting} waiting for your answer.`)
                : (he ? 'ענית על כל ההצעות. כשיגיעו חדשות נעדכן אותך.' : 'You answered all of them. We will tell you when new ones arrive.')}
            </p>
          )}
        </div>
        <Link
          href={`/${locale}/smart-match`}
          className="h-11 px-6 rounded-lg bg-white/10 hover:bg-white/20 ring-1 ring-white/25 text-white text-base font-bold inline-flex items-center justify-center"
        >
          {he ? '✦ דיוק עם העוזר החכם' : '✦ Refine with the assistant'}
        </Link>
      </div>

      {interestedInMe > 0 && (
        <div className="rounded-2xl bg-forest-500 text-white px-5 py-4 text-sm font-semibold">
          {he
            ? (interestedInMe === 1
              ? (vg === 'female' ? 'יש מי שמתעניין בך! עברי על ההצעות, ואם גם את מעוניינת, לחצי "מעוניינת".' : 'יש מי שמתעניינת בך! עבור על ההצעות, ואם גם אתה מעוניין, לחץ "מעוניין".')
              : (vg === 'female' ? `יש ${interestedInMe} מתעניינים בך! עברי על ההצעות, ואם גם את מעוניינת, לחצי "מעוניינת".` : `יש ${interestedInMe} מתעניינות בך! עבור על ההצעות, ואם גם אתה מעוניין, לחץ "מעוניין".`))
            : (interestedInMe === 1 ? 'Someone is interested in you! Go through the suggestions and press "Interested" if you are too.' : `${interestedInMe} people are interested in you! Go through the suggestions and press "Interested" if you are too.`)}
        </div>
      )}

      {learned.length > 0 && (
        <p className="text-sm text-forest-600 bg-white rounded-2xl px-4 py-3">
          <span className="font-semibold">{he ? 'העוזר התאים את ההצעות לפי מה שענית: ' : 'The assistant adjusted your suggestions: '}</span>
          {learned.join(' · ')}
        </p>
      )}

      {filterText && (
        <div className="flex items-center gap-2 flex-wrap text-sm text-forest-600">
          <span className="rounded-md bg-white px-4 py-1.5">
            {he ? 'סינון מהעוזר: ' : 'Assistant filter: '}{filterText}
          </span>
          <button
            type="button" onClick={() => { savePrefs({}); setPrefs({}) }}
            className="rounded-md border border-forest-200 px-4 py-1.5 hover:bg-forest-50"
          >
            {he ? 'ניקוי סינון' : 'Clear filter'}
          </button>
        </div>
      )}

      <p className="text-xs text-forest-500 bg-white rounded-md px-4 py-2 self-start">
        {he
          ? 'בכרטיס המלא אפשר לראות תמונות ורזומה. טלפון ומייל אינם נחשפים, ומספרים לבירורים נחשפים רק אחרי עניין הדדי.'
          : 'The full card shows photos and a resume. Phone and email are never shown, and inquiry contacts appear only after mutual interest.'}
      </p>

      {loadError && (
        <div className="rounded-2xl bg-white p-8 text-center text-forest-500">
          {he ? 'לא הצלחנו לטעון הצעות. נסו לרענן את העמוד.' : 'We could not load suggestions. Please refresh.'}
        </div>
      )}
      {all !== null && all.length === 0 && (
        <div className="rounded-2xl bg-white p-8 text-center text-forest-500">
          {he ? 'כרגע אין התאמה של 88% ומעלה. כשתהיה התאמה גבוהה באמת, נעדכן אותך והיא תופיע כאן.' : 'There is no 88%+ match right now. When a truly high match appears, we will tell you and it will show here.'}
        </div>
      )}
      {all !== null && all.length > 0 && shown.length === 0 && (
        <div className="rounded-2xl bg-white p-8 text-center text-forest-500">
          {he ? 'אין הצעות שמתאימות לסינון הזה. אפשר לנקות אותו.' : 'No suggestions match this filter. You can clear it.'}
        </div>
      )}

      {visible.map((p) => {
        const st = status[p.id]
        const reasons = he ? p.highlightsHe : p.highlightsEn
        const watch = he ? p.conflictsHe : p.conflictsEn
        return (
          <article key={p.id} className="rounded-2xl bg-white p-6 flex flex-col gap-4">
            <div className="flex items-start gap-4">
              <span className="w-14 h-14 shrink-0 rounded-2xl bg-forest-800 text-white flex items-center justify-center text-2xl font-light">
                {p.initial}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-lg font-bold text-forest-800">
                  {p.name || `${p.initial}.`} · {he ? `${p.gender === 'female' ? 'בת' : 'בן'} ${p.age}` : `Age ${p.age}`}
                  <VipBadge level={p.package} he={he} className="ms-2" />
                </p>
                <p className="text-sm text-forest-500">{p.city} · {p.community}</p>
                <p className="text-sm text-forest-500">{p.occupation} · {label(styleOpts, p.style, he)}</p>
                <p className={`mt-1.5 inline-block rounded-md px-3 py-0.5 text-xs font-semibold ${p.busy ? 'bg-forest-50 text-forest-600' : 'bg-forest-50 text-forest-500'}`}>
                  {p.busy
                    ? (he ? (p.gender === 'female' ? 'מיועדת באמצע תהליך' : 'מיועד באמצע תהליך') : 'In the middle of a process')
                    : (he ? (p.gender === 'female' ? 'פנויה' : 'פנוי') : 'Available')}
                </p>
              </div>
              <div className="text-center shrink-0">
                <p className="text-3xl font-light text-forest-500 tabular-nums" dir="ltr">{p.score}%</p>
                <p className="text-[11px] text-forest-400">{he ? 'התאמה' : 'match'}</p>
              </div>
            </div>

            <div className="h-1.5 rounded-full bg-sand overflow-hidden">
              <div className="h-full rounded-full bg-forest-500" style={{ width: `${p.score}%` }} />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {p.traits.map((tr) => (
                <span key={tr} className="rounded-md bg-forest-50 text-forest-600 text-xs px-3 py-1">{label(traitOpts, tr, he)}</span>
              ))}
            </div>

            {reasons.length > 0 && (
              <div>
                <p className="text-xs font-semibold tracking-wide text-forest-400 mb-1.5">{he ? 'למה זה מתאים' : 'WHY IT FITS'}</p>
                <ul className="flex flex-col gap-1">
                  {reasons.map((r) => (
                    <li key={r} className="text-sm text-forest-700 flex gap-2"><span className="text-forest-500">✓</span>{r}</li>
                  ))}
                </ul>
              </div>
            )}
            {watch.length > 0 && (
              <div className="rounded-2xl bg-sand px-4 py-3">
                <p className="text-xs font-semibold text-forest-400 mb-1">{he ? 'שווה לברר' : 'WORTH CHECKING'}</p>
                {watch.map((w) => <p key={w} className="text-sm text-forest-600">• {w}</p>)}
              </div>
            )}

            <button
              type="button" onClick={() => setOpenId(p.id)}
              className="self-start h-11 px-6 rounded-lg border border-forest-200 text-forest-700 hover:bg-forest-50 text-base font-bold shadow-sm"
            >
              {he ? 'לכרטיס המלא ולתמונות' : 'Full card and photos'}
            </button>

            {!st && (p.busy || meBusy) && (
              <p className="rounded-md bg-sand text-forest-500 text-sm px-5 py-3 text-center">
                {meBusy
                  ? (he ? (vg === 'female' ? 'את באמצע תהליך שידוך, ולכן אי אפשר לסמן עניין כרגע.' : 'אתה באמצע תהליך שידוך, ולכן אי אפשר לסמן עניין כרגע.') : 'You are in the middle of a match, so you cannot show interest right now.')
                  : (he ? (p.gender === 'female' ? 'המיועדת באמצע תהליך, ולכן אי אפשר לסמן עניין כרגע.' : 'המיועד באמצע תהליך, ולכן אי אפשר לסמן עניין כרגע.') : 'This person is in the middle of a process, so interest cannot be sent right now.')}
              </p>
            )}
            {!st && !p.busy && !meBusy && (
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => record(p, 'interested')}
                  className="flex-1 h-12 rounded-lg bg-forest-500 hover:bg-forest-600 text-white font-bold text-base transition-colors"
                >
                  {he ? (vg === 'female' ? 'מעוניינת' : 'מעוניין') : 'Interested'}
                </button>
                <button
                  onClick={() => { setPassFor(p); setReason(''); setNote('') }}
                  className="h-12 px-6 rounded-lg border border-forest-200 text-forest-600 hover:bg-forest-50 text-base font-bold transition-colors shadow-sm"
                >
                  {he ? 'לא כרגע' : 'Not now'}
                </button>
              </div>
            )}
            {st === 'interested' && (
              <p className="rounded-md bg-forest-50 text-forest-700 text-sm px-5 py-3 text-center">
                {he ? '✓ העניין שלך נשלח בדיסקרטיות. ממתינים לצד השני.' : '✓ Your interest was sent discreetly. Waiting for the other side.'}
              </p>
            )}
            {st === 'mutual' && (
              <div className="rounded-3xl bg-forest-800 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <p className="flex-1 text-sm">
                  {he ? 'יש עניין הדדי! שדכנית תיכנס לתמונה ותיצור איתך קשר.' : 'Mutual interest! A matchmaker will step in and contact you.'}
                </p>
                <button
                  type="button" onClick={() => setDatesId(p.id)}
                  className="h-11 px-6 rounded-lg bg-white/10 hover:bg-white/20 ring-1 ring-white/25 text-white font-bold text-base"
                >
                  {he ? 'מקומות לדייט' : 'Date places'}
                </button>
                <Link
                  href={`/${locale}/contact`}
                  className="h-11 px-6 rounded-lg bg-forest-500 hover:bg-forest-600 text-white font-bold text-base inline-flex items-center justify-center"
                >
                  {he ? 'לדבר עם שדכנית' : 'Talk to a matchmaker'}
                </Link>
              </div>
            )}
          </article>
        )
      })}
    </section>
  )
}
