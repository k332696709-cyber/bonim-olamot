import Link from 'next/link'
import { getLocale } from 'next-intl/server'

/**
 * "Page not found": shown for any address that does not exist, inside the normal site layout (header and
 * footer). It points to the two things a lost visitor most likely wants: the home page and registration.
 * A server component, so the text is in the page itself (not added later by script). A not-found page gets no
 * params, so the language comes from next-intl, which reads it from the address.
 */
export default async function NotFound() {
  const locale = (await getLocale()) === 'en' ? 'en' : 'he'
  const he = locale === 'he'

  const btn = 'inline-flex items-center justify-center h-12 px-7 rounded-lg border-2 text-base font-bold font-display transition-colors duration-150'

  return (
    <main className="bg-sand px-4 py-20 sm:py-28" dir={he ? 'rtl' : 'ltr'}>
      <div className="max-w-2xl mx-auto text-center">
        <p className="font-display text-7xl sm:text-9xl leading-none text-forest-500" aria-hidden="true">404</p>
        <h1 className="mt-6 text-3xl sm:text-5xl text-forest-800">{he ? 'העמוד לא נמצא' : 'Page not found'}</h1>
        <p className="mt-4 text-lg text-forest-600">
          {he
            ? 'הכתובת שהוקלדה לא קיימת, או שהעמוד הועבר. אפשר לחזור לדף הבית או להירשם.'
            : 'This address does not exist, or the page has moved. You can go back to the home page or register.'}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href={`/${locale}`} className={`${btn} bg-forest-800 text-white border-forest-800 hover:bg-forest-700 hover:border-forest-700`}>
            {he ? 'חזרה לדף הבית' : 'Back to the home page'}
          </Link>
          <Link href={`/${locale}/register/male`} className={`${btn} bg-white text-forest-800 border-forest-800 hover:bg-forest-50`}>
            {he ? 'הרשמה למיועד' : 'Register: man'}
          </Link>
          <Link href={`/${locale}/register/female`} className={`${btn} bg-white text-forest-800 border-forest-800 hover:bg-forest-50`}>
            {he ? 'הרשמה למיועדת' : 'Register: woman'}
          </Link>
        </div>
      </div>
    </main>
  )
}
