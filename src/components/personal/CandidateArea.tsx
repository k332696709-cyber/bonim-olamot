'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { clearSession, restoreSession } from '@/lib/auth/session'
import { loadCandidate, type CandidateState } from '@/lib/auth/candidate'
import { PhotoSlots } from '@/components/personal/PhotoSlots'
import { AppShell, type AppTab } from '@/components/personal/AppShell'
import { ReceivedList } from '@/components/personal/ReceivedList'
import { MessagesTab } from '@/components/personal/MessagesTab'
import { PhotoViewer } from '@/components/ui/PhotoViewer'
import { ProposalsList } from '@/components/proposals/ProposalsList'
import type { AnyProfile } from '@/lib/matchmaking/assistant'
import { NotificationSettings } from '@/components/personal/NotificationSettings'
import { DeleteAccount } from '@/components/personal/DeleteAccount'
import { MyPackage } from '@/components/personal/MyPackage'
import { questionnaireProgress } from '@/lib/registration/completion'
import { TallyRegistrationForm } from '@/components/forms/TallyRegistrationForm'
import { FEMALE_FORM, MALE_FORM } from '@/constants/registrationForms'
import {
  FEMALE_STYLE_OPTIONS, MALE_STYLE_OPTIONS, TRAIT_OPTIONS_FEMALE, TRAIT_OPTIONS_MALE,
} from '@/constants/formOptions'

const label = (opts: { value: string; he: string; en: string }[], v: string, he: boolean) => {
  const o = opts.find((x) => x.value === v)
  return o ? (he ? o.he : o.en) : v
}

/**
 * The candidate's own area. Right after registering it shows only the status ("waiting for
 * approval"). Once the administrator approves the registration, the candidate sees their full
 * profile and can use the smart assistant.
 */
export function CandidateArea({ locale }: { locale: string }) {
  const he = locale === 'he'
  const router = useRouter()
  const [state, setState] = useState<CandidateState | null>(null)
  const [isStaff, setIsStaff] = useState(false)
  const [editing, setEditing] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')
  const [viewHeader, setViewHeader] = useState(false)
  const [tab, setTab] = useState<AppTab>('matches')

  // The tab lives in the address (#matches, #received, #me), so links and notifications can open it.
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.replace('#', '')
      setTab(h === 'received' ? 'received' : h === 'messages' ? 'messages' : h === 'me' ? 'me' : 'matches')
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])
  // How many messages from matchmakers are waiting (the badge on the Messages tab).
  const [unread, setUnread] = useState(0)
  // Unread messages inside proposals (the badge on "proposals I received").
  const [receivedUnread, setReceivedUnread] = useState(0)
  const refreshUnread = async () => {
    try {
      const { data } = await createClient().auth.getSession()
      if (!data.session) return
      const res = await fetch('/api/candidate/messages', { headers: { Authorization: `Bearer ${data.session.access_token}` } })
      if (res.ok) {
        const json = await res.json()
        setUnread(json.unread ?? 0)
        setReceivedUnread(Object.values((json.unreadByMatch ?? {}) as Record<string, number>).reduce((a, b) => a + b, 0))
      }
    } catch { /* no badge */ }
  }
  useEffect(() => { refreshUnread() }, [])
  // A dot on "proposals I received" while there is a proposal the candidate has not opened yet, or a fee waiting for confirmation.
  const [receivedNew, setReceivedNew] = useState(false)
  const receivedIds = useRef<string[]>([])
  const SEEN_KEY = 'received-seen'
  const markReceivedSeen = () => {
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(receivedIds.current)) } catch { /* ignore */ }
    setReceivedNew(false)
  }
  useEffect(() => {
    ;(async () => {
      try {
        const { data } = await createClient().auth.getSession()
        if (!data.session) return
        const res = await fetch('/api/candidate/received', { headers: { Authorization: `Bearer ${data.session.access_token}` } })
        if (!res.ok) return
        const list: { matchId: string; fee: { acknowledged: boolean } | null }[] = (await res.json()).received ?? []
        receivedIds.current = list.map((r) => r.matchId)
        let seen: string[] = []
        try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') } catch { /* none */ }
        const unseen = list.some((r) => !seen.includes(r.matchId))
        const waitingFee = list.some((r) => r.fee && !r.fee.acknowledged)
        if (window.location.hash === '#received') markReceivedSeen()
        else setReceivedNew(unseen || waitingFee)
      } catch { /* no dot */ }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const goTab = (t: AppTab) => {
    window.history.replaceState(null, '', `#${t}`)
    setTab(t)
    if (t === 'received') markReceivedSeen()
  }

  useEffect(() => {
    let alive = true
    ;(async () => {
      const [c, staff] = await Promise.all([loadCandidate(), restoreSession()])
      if (!alive) return
      setIsStaff(!!staff)
      setState(c)
    })()
    return () => { alive = false }
  }, [])

  const reload = async () => setState(await loadCandidate())

  const signOut = async () => {
    await createClient().auth.signOut()
    clearSession()
    router.push(`/${locale}/login`)
  }

  const shell = (children: React.ReactNode) => (
    <div className="min-h-[calc(100vh-4rem)] bg-sand" dir={he ? 'rtl' : 'ltr'}>
      <div className="hero-dark text-white text-center px-4 py-14 sm:py-20 mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold">{he ? 'האזור האישי' : 'My area'}</h1>
      </div>
      <div className="max-w-2xl mx-auto px-4 pb-24">{children}</div>
    </div>
  )

  const app = (content: React.ReactNode) => (
    <AppShell he={he} locale={locale} tab={tab} onTab={goTab} unread={unread} receivedNew={receivedNew} receivedUnread={receivedUnread}>{content}</AppShell>
  )

  if (!state) return shell(<p className="text-center text-forest-400 py-10">{he ? 'טוען...' : 'Loading…'}</p>)

  // Not signed in as a candidate
  if (state.status === 'signed_out' || state.status === 'not_candidate') {
    return shell(
      <div className="rounded-3xl bg-white px-6 py-12 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-forest-800 text-white flex items-center justify-center text-2xl mb-5">✓</div>
        {isStaff ? (
          <>
            <h2 className="text-xl font-bold text-forest-800 mb-2">{he ? 'החשבון הזה הוא של שדכן, שדכנית או מנהל' : 'You are signed in as a matchmaker or admin'}</h2>
            <Link href={`/${locale}/matchmaker`} className="inline-flex mt-4 h-12 items-center px-8 rounded-lg bg-forest-500 hover:bg-forest-600 text-white text-base font-bold">
              {he ? 'לאזור השדכנים' : 'Go to the matchmakers’ area'}
            </Link>
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold text-forest-800 mb-2">{he ? 'האזור האישי למי שנרשם' : 'The personal area is for registered candidates'}</h2>
            <p className="text-forest-500 mb-6">
              {he ? 'היכנסו עם המייל והסיסמה שבחרתם בהרשמה.' : 'Sign in with the email and password you chose when registering.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href={`/${locale}/login`} className="h-12 px-8 rounded-lg bg-forest-500 hover:bg-forest-600 text-white text-base font-bold inline-flex items-center justify-center">
                {he ? 'כניסה' : 'Sign in'}
              </Link>
              <Link href={`/${locale}/register/male`} className="h-12 px-8 rounded-lg bg-forest-800 hover:bg-forest-700 text-white text-base font-bold inline-flex items-center justify-center">
                {he ? 'הרשמה למיועדים' : 'Register – men'}
              </Link>
              <Link href={`/${locale}/register/female`} className="h-12 px-8 rounded-lg bg-forest-800 hover:bg-forest-700 text-white text-base font-bold inline-flex items-center justify-center">
                {he ? 'הרשמה למיועדות' : 'Register – women'}
              </Link>
            </div>
          </>
        )}
      </div>,
    )
  }

  const a = state.answers ?? {}
  const submitted = state.submittedAt
    ? new Date(state.submittedAt).toLocaleDateString(he ? 'he-IL' : 'en-GB')
    : ''

  // Registered, but the questionnaire is not finished: the profile is hidden from matchmakers until it is 100%.
  if (state.status === 'pending') {
    const progress = questionnaireProgress(state.gender === 'female' ? FEMALE_FORM : MALE_FORM, a)
    const started = progress.done > 0
    const pendingMe = (
      <div className="flex flex-col gap-5">
        <MyPackage he={he} />
        <div className="rounded-3xl bg-white px-6 py-10 sm:px-10 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-forest-800 text-white flex items-center justify-center text-2xl mb-5">✓</div>
          <h2 className="text-2xl font-bold text-forest-800 mb-2">
            {he ? `שלום ${a.fullName ?? ''}` : `Hello ${a.fullName ?? ''}`}
          </h2>
          <p className="text-forest-600 mb-6">
            {he
              ? 'החשבון שלך נפתח. כדי שהפרופיל שלך יוצג לשדכנים צריך להשלים את שאלון ההיכרות עד 100%.'
              : 'Your account is open. To show your profile to matchmakers, complete the questionnaire to 100%.'}
          </p>
          <div className="max-w-md mx-auto">
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-sm font-semibold text-forest-700">{he ? 'השאלון מולא' : 'Questionnaire completed'}</span>
              <span className="text-2xl font-bold text-forest-500 tabular-nums" dir="ltr">{progress.percent}%</span>
            </div>
            <div className="h-3 rounded-full bg-sand overflow-hidden">
              <div className="h-full rounded-full bg-forest-500 transition-all duration-500" style={{ width: `${progress.percent}%` }} />
            </div>
          </div>
          <ul className="max-w-md mx-auto mt-6 flex flex-col gap-2 text-sm text-start">
            {progress.steps.map((st) => (
              <li key={st.title} className="flex items-center justify-between gap-3 rounded-2xl bg-[#f7f7f7] px-4 py-2.5">
                <span className="text-forest-700">{st.title}</span>
                <span className={st.total > 0 && st.done === st.total ? 'text-green-700 font-semibold' : 'text-forest-400 tabular-nums'}>
                  {st.total > 0 && st.done === st.total ? '✓' : `${st.done}/${st.total}`}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href={`/${locale}/personal/questionnaire`}
            className="inline-flex mt-8 h-12 items-center px-9 rounded-lg bg-forest-500 hover:bg-forest-600 text-white text-base font-bold"
          >
            {started ? (he ? 'המשך לשאלון' : 'Continue the questionnaire') : (he ? 'התחלת השאלון' : 'Start the questionnaire')}
          </Link>
        </div>
        <NotificationSettings he={he} initialSms={a.notifySms === '1'} initialCalls={a.notifyCalls === '1'} initialPhotosPrivate={a.photosPrivate === '1'} />
        <div className="flex justify-center">
          <button onClick={signOut} className="h-11 px-6 rounded-lg border border-forest-200 text-forest-700 hover:bg-forest-50 text-base font-bold shadow-sm">
            {he ? 'יציאה' : 'Sign out'}
          </button>
        </div>
        <DeleteAccount he={he} locale={locale} />
      </div>
    )
    const pendingPrompt = (
      <div className="rounded-3xl bg-white px-6 py-12 text-center">
        <h2 className="text-xl font-bold text-forest-800 mb-2">{he ? 'צריך להשלים את השאלון' : 'Please complete the questionnaire'}</h2>
        <p className="text-forest-500 mb-6">
          {he ? 'אחרי שתשלימו את שאלון ההיכרות עד 100% יופיעו כאן הצעות.' : 'Once you complete the questionnaire to 100%, suggestions will appear here.'}
        </p>
        <button type="button" onClick={() => goTab('me')} className="h-12 px-8 rounded-lg bg-forest-500 hover:bg-forest-600 text-white text-base font-bold">
          {he ? 'להשלמת השאלון' : 'Complete the questionnaire'}
        </button>
      </div>
    )
    return app(tab === 'me' ? pendingMe : tab === 'messages' ? <MessagesTab he={he} onRead={() => setUnread(0)} /> : pendingPrompt)
  }

  // Approved: the full profile
  const p = state.profile as any
  const styleOpts = state.gender === 'female' ? FEMALE_STYLE_OPTIONS : MALE_STYLE_OPTIONS
  const traitOpts = state.gender === 'female' ? TRAIT_OPTIONS_FEMALE : TRAIT_OPTIONS_MALE
  const rows: [string, string | undefined][] = [
    [he ? 'גיל' : 'Age', p?.age ? String(p.age) : undefined],
    [he ? 'עיר' : 'City', p?.city],
    [he ? 'קהילה' : 'Community', p?.community],
    [he ? 'עיסוק' : 'Occupation', p?.occupation],
    [he ? 'מצב משפחתי' : 'Marital status', p?.status],
    [he ? 'סגנון' : 'Style', p?.style ? label(styleOpts, p.style, he) : undefined],
    [he ? 'טלפון' : 'Phone', p?.phone],
    [he ? 'אימייל' : 'Email', p?.email],
  ]

  if (editing && state.gender) {
    return app(
      <div className="flex flex-col gap-4">
        <div className="rounded-3xl bg-white px-6 py-5">
          <h2 className="text-xl font-bold text-forest-800">{he ? 'עריכת הפרופיל' : 'Edit your profile'}</h2>
          <p className="text-sm text-forest-500 mt-1">
            {he
              ? 'כל הפרטים שמילאתם בהרשמה. אחרי השמירה הם מתעדכנים גם אצל השדכנים. את התמונות מנהלים בעמוד הפרופיל, וכתובת המייל לא ניתנת לשינוי כאן.'
              : 'All the details you filled in when registering. After saving, matchmakers see the update too. Photos are managed on your profile page, and the email address cannot change here.'}
          </p>
        </div>
        <TallyRegistrationForm
          form={state.gender === 'female' ? FEMALE_FORM : MALE_FORM}
          endpoint="/api/candidate/profile"
          mode="edit"
          initialValues={state.answers ?? {}}
          onCancel={() => setEditing(false)}
          onSaved={async () => {
            await reload()
            setEditing(false)
            setSavedMsg(he ? 'הפרופיל עודכן.' : 'Profile updated.')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      </div>,
    )
  }

  const meView = (
    <div className="flex flex-col gap-5">
      <MyPackage he={he} />
      {viewHeader && (() => {
        const list = (state.photos ?? []).filter((x) => x.url)
        const urls = list.length > 0 ? list.map((x) => x.url as string) : [state.photoUrl as string]
        const at = Math.max(0, list.findIndex((x) => x.url === state.photoUrl))
        return <PhotoViewer photos={urls} start={at} onClose={() => setViewHeader(false)} />
      })()}
      <div className="rounded-3xl bg-white p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-3">
          {state.photoUrl && (
            // Signed URL from private storage, so next/image is not used.
            // eslint-disable-next-line @next/next/no-img-element
            <button type="button" onClick={() => setViewHeader(true)} aria-label={he ? 'הגדלת התמונה' : 'View photo'} className="cursor-zoom-in">
              <img src={state.photoUrl} alt="" className="w-24 h-24 rounded-3xl object-cover bg-sand" />
            </button>
          )}
          <div>
            <p className="text-sm font-semibold text-forest-500">{he ? 'הפרופיל שלי' : 'MY PROFILE'}</p>
            <h2 className="text-2xl font-bold text-forest-800">{p?.firstName} {p?.lastName}</h2>
          </div>
          <button
            type="button"
            onClick={() => { setSavedMsg(''); setEditing(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
            className="ms-auto h-11 px-6 rounded-lg bg-forest-800 hover:bg-forest-700 text-white text-base font-bold"
          >
            {he ? 'עריכת הפרופיל' : 'Edit profile'}
          </button>
        </div>
        {savedMsg && <p className="rounded-2xl bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 mb-4" role="status">{savedMsg}</p>}

        <PhotoSlots photos={state.photos ?? []} he={he} onChanged={reload} />
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
          {rows.filter(([, v]) => v).map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-semibold text-forest-400">{k}</dt>
              <dd className="text-forest-800 break-words">{v}</dd>
            </div>
          ))}
        </dl>
        {p?.traits?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-5">
            {p.traits.map((tr: string) => (
              <span key={tr} className="rounded-md bg-forest-50 text-forest-600 text-xs px-3 py-1">{label(traitOpts, tr, he)}</span>
            ))}
          </div>
        )}
      </div>

      {p?.aboutMe && (
        <div className="rounded-3xl bg-white p-6 sm:p-8">
          <h3 className="font-bold text-forest-800 mb-2">{he ? 'על עצמי' : 'About me'}</h3>
          <p className="whitespace-pre-wrap break-words text-sm text-forest-700 leading-relaxed">{p.aboutMe}</p>
        </div>
      )}
      {p?.aboutPartner && (
        <div className="rounded-3xl bg-white p-6 sm:p-8">
          <h3 className="font-bold text-forest-800 mb-2">{he ? (state.gender === 'female' ? 'מה אני מחפשת' : 'מה אני מחפש') : 'What I am looking for'}</h3>
          <p className="whitespace-pre-wrap break-words text-sm text-forest-700 leading-relaxed">{p.aboutPartner}</p>
        </div>
      )}

      <NotificationSettings he={he} initialSms={a.notifySms === '1'} initialCalls={a.notifyCalls === '1'} initialPhotosPrivate={a.photosPrivate === '1'} />

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link href={`/${locale}/smart-match`} className="h-12 px-8 rounded-lg bg-forest-500 hover:bg-forest-600 text-white text-base font-bold inline-flex items-center justify-center">
          {he ? 'לעוזר החכם' : 'To the smart assistant'}
        </Link>
        <button onClick={signOut} className="h-12 px-8 rounded-lg border border-forest-200 text-forest-700 hover:bg-white text-base font-bold shadow-sm">
          {he ? 'יציאה' : 'Sign out'}
        </button>
      </div>
      <DeleteAccount he={he} locale={locale} />
    </div>
  )

  return app(
    tab === 'matches'
      ? (state.profile ? <ProposalsList locale={locale} me={state.profile as unknown as AnyProfile} /> : null)
      : tab === 'received'
        ? <ReceivedList locale={locale} onUnreadChange={setReceivedUnread} />
        : tab === 'messages'
          ? <MessagesTab he={he} onRead={() => setUnread(0)} />
          : meView,
  )
}
