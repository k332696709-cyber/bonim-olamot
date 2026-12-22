'use client'

import { useEffect, useState } from 'react'
import type { RegistrationForm } from '@/constants/registrationForms'
import { FREE_START_HE, PACKAGES, packageLevel, type PackageLevel } from '@/constants/packages'
import { PackageCards } from '@/components/packages/PackageCards'
import { TallyRegistrationForm } from './TallyRegistrationForm'

/**
 * The registration, with the packages first. Whoever presses "register" sees the four packages before
 * anything else, picks one, and only then gets the same registration form as before. The choice is kept
 * in the browser, so it survives the round trip to Google sign-in, and is sent with the registration.
 * The free package is registered as usual; a paid one is a request the administrator approves.
 */
export function RegistrationWithPackages({ form, endpoint }: { form: RegistrationForm; endpoint: string }) {
  const storeKey = `reg-package:${form.gender}`
  const [ready, setReady] = useState(false)
  const [chosen, setChosen] = useState<PackageLevel | null>(null)
  // The pick on the packages screen, before "continue" is pressed.
  const [pick, setPick] = useState<PackageLevel | null>(null)

  useEffect(() => {
    // A link from the home page (?package=2) opens the packages screen with that package already picked.
    const wanted = new URLSearchParams(window.location.search).get('package')
    if (wanted && ['1', '2', '3', '4'].includes(wanted)) {
      try { localStorage.removeItem(storeKey) } catch { /* ignore */ }
      setChosen(null)
      setPick(packageLevel(wanted))
      setReady(true)
      return
    }
    try {
      const saved = localStorage.getItem(storeKey)
      if (saved) setChosen(packageLevel(saved))
    } catch { /* no saved choice */ }
    setReady(true)
  }, [storeKey])

  const confirm = (level: PackageLevel) => {
    try { localStorage.setItem(storeKey, String(level)) } catch { /* the choice just is not kept */ }
    setChosen(level)
  }
  const change = () => {
    setPick(chosen)
    setChosen(null)
    try { localStorage.removeItem(storeKey) } catch { /* ignore */ }
  }
  const registered = () => {
    try { localStorage.removeItem(storeKey) } catch { /* ignore */ }
  }

  if (!ready) return null

  if (chosen === null) {
    return (
      <div dir="rtl" className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <p className="font-bold text-sm text-burgundy-500">שלב 1 מתוך 2</p>
          <h2 className="text-5xl sm:text-6xl leading-none text-navy-800">בוחרים חבילה</h2>
          <p className="text-navy-700 text-lg max-w-2xl leading-snug">
            כל חבילה כוללת את כל מה שיש בחבילה שלפניה, ומוסיפה עוד. {FREE_START_HE} אפשר גם לבחור חבילה עם ליווי אישי.
          </p>
          <p className="rounded-2xl bg-amber-50 text-amber-800 ring-1 ring-amber-200 text-sm font-semibold px-4 py-3 max-w-2xl">
            התשלום עדיין לא מחובר באתר. חבילה בתשלום מתחילה אחרי שנחזור אליכם עם פרטי התשלום, ועד אז הפרופיל נפתח בחבילה 1.
          </p>
        </div>

        <PackageCards selected={pick} onSelect={setPick} />

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            disabled={pick === null}
            onClick={() => pick !== null && confirm(pick)}
            className="h-14 px-10 rounded-lg border-2 border-burgundy-500 bg-burgundy-500 hover:bg-transparent hover:text-burgundy-500 text-white text-lg font-display transition-colors disabled:opacity-50"
          >
            {pick === null ? 'בחרו חבילה כדי להמשיך' : 'המשך להרשמה'}
          </button>
          {pick !== null && (
            <p className="text-xs text-navy-400">
              החבילה שנבחרה: {PACKAGES.find((p) => p.level === pick)?.nameHe}
            </p>
          )}
        </div>
      </div>
    )
  }

  const info = PACKAGES.find((p) => p.level === chosen)!
  return (
    <div className="flex flex-col gap-4">
      <div dir="rtl" className="rounded-2xl bg-white px-5 py-3 flex items-center justify-between gap-3 text-sm">
        <span className="text-navy-700">
          <span className="text-navy-400">החבילה שבחרתם: </span>
          <span className="font-bold">{info.nameHe}</span>
        </span>
        <button type="button" onClick={change} className="text-burgundy-500 hover:text-burgundy-600 font-semibold shrink-0">
          שינוי
        </button>
      </div>
      <TallyRegistrationForm form={form} endpoint={endpoint} packageLevel={chosen} onRegistered={registered} />
    </div>
  )
}
