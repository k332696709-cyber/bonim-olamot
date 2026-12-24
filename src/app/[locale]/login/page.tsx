'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { PageHero } from '@/components/layout/PageHero'
import { restoreSession, setSession } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/client'
import { loadCandidate } from '@/lib/auth/candidate'
import { GoogleButton } from '@/components/forms/GoogleButton'

export default function LoginPage({ params: { locale } }: { params: { locale: string } }) {
  const router = useRouter()
  const isHe = locale === 'he'

  // Already signed in (saved sign-in): go straight to the area, no password again.
  useEffect(() => {
    restoreSession().then(async (s) => {
      if (s) return router.replace(`/${locale}/matchmaker`)
      const c = await loadCandidate()
      if (c.status === 'pending' || c.status === 'approved') return router.replace(`/${locale}/personal`)
      // Signed in (for example with Google) but never registered.
      if (c.status === 'not_candidate') setNeedsRegistration(true)
    })
  }, [locale, router])

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const [needsRegistration, setNeedsRegistration] = useState(false)

  // Asks Supabase to email a reset link. The answer is always the same, so nobody can use this
  // form to find out which emails have an account.
  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await createClient().auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/${locale}/reset-password`,
      })
    } catch {
      /* same message either way */
    } finally {
      setLoading(false)
      setResetSent(true)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const supabase = createClient()

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError || !authData.user) {
        setError(isHe ? 'פרטי הכניסה שגויים. נסו שוב.' : 'Incorrect credentials. Please try again.')
        return
      }

      // Matchmaker / admin?
      const { data: matchmaker } = await supabase
        .from('matchmakers')
        .select('id, first_name, last_name, email, is_admin')
        .eq('user_id', authData.user.id)
        .maybeSingle()

      if (matchmaker) {
        setSession({
          name: `${matchmaker.first_name} ${matchmaker.last_name}`,
          email: matchmaker.email,
          role: matchmaker.is_admin ? 'admin' : 'matchmaker',
          matchmakerId: (matchmaker as any).id,
        })
        router.push(`/${locale}/matchmaker`)
        return
      }

      // Candidate (registered man / woman)?
      const candidate = await loadCandidate()
      if (candidate.status === 'pending' || candidate.status === 'approved') {
        router.push(`/${locale}/personal`)
        return
      }

      await supabase.auth.signOut()
      setError(isHe
        ? 'החשבון עדיין לא אושר. אם נרשמתם כשדכן או כשדכנית, הבקשה ממתינה לאישור מנהל האתר.'
        : 'This account is not approved yet. If you applied as a matchmaker, your request is waiting for the administrator.')
      return

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-sand">
      <PageHero
        badge={isHe ? 'כניסה למערכת' : 'Sign in'}
        title={isHe ? 'ברוכים השבים' : 'Welcome back'}
        subtitle={isHe ? 'מועמדים, שדכנים ומנהל: היכנסו עם המייל והסיסמה שלכם' : 'Candidates, matchmakers and admins: sign in with your email and password'}
      />
      <div className="w-full max-w-md mx-auto px-4 pb-16 pt-10 relative">
        <div className="bg-white rounded-2xl px-8 py-10">
          {forgot ? (
            <form onSubmit={handleForgot} className="flex flex-col gap-4" dir={isHe ? 'rtl' : 'ltr'}>
              <h2 className="text-lg font-bold text-forest-800">{isHe ? 'שכחתי סיסמה' : 'Forgot password'}</h2>
              {resetSent ? (
                <p className="text-sm text-forest-600 leading-relaxed" role="status">
                  {isHe
                    ? 'אם קיים חשבון עם המייל הזה, נשלח אליו קישור לבחירת סיסמה חדשה. כדאי לבדוק גם בתיקיית הספאם.'
                    : 'If an account exists for this email, a link to choose a new password was sent. Check your spam folder too.'}
                </p>
              ) : (
                <>
                  <p className="text-sm text-gray-500">{isHe ? 'הקלידו את המייל שאיתו נרשמתם ונשלח אליו קישור.' : 'Enter the email you signed up with and we will send you a link.'}</p>
                  <input
                    type="email" value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" autoComplete="email" required
                    aria-label={isHe ? 'כתובת דוא"ל' : 'Email address'}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-forest-300 focus:border-forest-400 transition"
                  />
                  <button type="submit" disabled={loading || !email.trim()} className="w-full py-3.5 rounded-lg bg-forest-500 hover:bg-forest-600 disabled:opacity-60 text-white text-base font-bold transition-all">
                    {loading ? (isHe ? 'שולח...' : 'Sending…') : isHe ? 'שליחת קישור' : 'Send link'}
                  </button>
                </>
              )}
              <button type="button" onClick={() => { setForgot(false); setResetSent(false) }} className="text-sm text-forest-500 underline self-center">
                {isHe ? 'חזרה לכניסה' : 'Back to sign in'}
              </button>
            </form>
          ) : (
          <div className="flex flex-col gap-4" dir={isHe ? 'rtl' : 'ltr'}>
          {needsRegistration && (
            <div className="rounded-2xl bg-forest-50 border border-forest-100 px-4 py-3 text-sm text-forest-700 leading-relaxed" role="status">
              {isHe ? 'לחשבון הזה עדיין אין הרשמה. אפשר להירשם עכשיו: ' : 'This account has no registration yet. You can register now: '}
              <Link href={`/${locale}/register/male`} className="underline font-semibold">{isHe ? 'מיועדים' : 'men'}</Link>
              {' · '}
              <Link href={`/${locale}/register/female`} className="underline font-semibold">{isHe ? 'מיועדות' : 'women'}</Link>
              {' · '}
              <Link href={`/${locale}/register/matchmaker`} className="underline font-semibold">{isHe ? 'שדכנים' : 'matchmakers'}</Link>
              {isHe ? '. אם כבר שלחתם בקשת שדכן, היא ממתינה לאישור המנהל.' : '. If you already sent a matchmaker request, it is waiting for the administrator.'}
            </div>
          )}
          <GoogleButton label={isHe ? 'כניסה עם גוגל' : 'Sign in with Google'} nextPath={`/${locale}/login`} />
          <form onSubmit={handleLogin} className="flex flex-col gap-4" dir={isHe ? 'rtl' : 'ltr'}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="text-sm font-medium text-gray-700">
                {isHe ? 'כתובת דוא"ל' : 'Email address'}
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700
                  placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-300
                  focus:border-forest-400 transition"
                dir="ltr"
                autoComplete="email"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-password" className="text-sm font-medium text-gray-700">
                {isHe ? 'סיסמה' : 'Password'}
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full ps-4 pe-20 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700
                    placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-300
                    focus:border-forest-400 transition"
                  dir="ltr"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 end-0 px-4 text-xs font-semibold text-forest-600 hover:text-forest-800"
                >
                  {showPassword ? (isHe ? 'הסתרה' : 'Hide') : (isHe ? 'הצגה' : 'Show')}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-500 text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-lg bg-forest-500 hover:bg-forest-600 disabled:opacity-60
                text-white text-sm font-bold transition-all duration-150"
            >
              {loading
                ? (isHe ? 'מתחבר...' : 'Signing in...')
                : (isHe ? 'כניסה' : 'Sign In')}
            </button>
            <button type="button" onClick={() => { setForgot(true); setError('') }} className="text-sm text-forest-500 underline self-center">
              {isHe ? 'שכחתי סיסמה' : 'Forgot password?'}
            </button>
          </form>
          <div className="border-t border-forest-100 pt-4 text-center text-sm text-forest-700">
            <p className="mb-1">{isHe ? 'עדיין אין לכם חשבון? ההרשמה חינם.' : 'No account yet? Registration is free.'}</p>
            <p>
              <Link href={`/${locale}/register/male`} className="underline font-semibold">{isHe ? 'הרשמה למיועד' : 'Register: men'}</Link>
              {' · '}
              <Link href={`/${locale}/register/female`} className="underline font-semibold">{isHe ? 'הרשמה למיועדת' : 'Register: women'}</Link>
              {' · '}
              <Link href={`/${locale}/register/matchmaker`} className="underline font-semibold">{isHe ? 'הרשמה לשדכנים' : 'Matchmakers'}</Link>
            </p>
          </div>
          </div>
          )}
        </div>

        {/* Back link */}
        <div className="mt-6 text-center">
          <Link
            href={`/${locale}`}
            className="text-xs text-gray-400 hover:text-forest-500 transition-colors"
          >
            {isHe ? '← חזרה לדף הבית' : '← Back to home'}
          </Link>
        </div>
      </div>
    </div>
  )
}
