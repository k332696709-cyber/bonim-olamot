'use client'

import { useEffect, useState } from 'react'
import type { RegistrationForm } from '@/constants/registrationForms'
import { PACKAGES, packageLevel, type PackageLevel } from '@/constants/packages'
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
        <div className="rounded-[32px] bg-white shadow-card px-6 py-8 text-center flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-widest text-burgundy-500">שלב 1 מתוך 2</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-800">בוחרים חבילה</h2>
          <p className="text-navy-500 text-sm sm:text-base">
            כל חבילה כוללת את כל מה שיש בחבילה שלפניה, ומוסיפה עוד. מתחילים בחינם, או בוחרים חבילה עם ליווי אישי.
          </p>
          <p className="mx-auto inline-flex items-center rounded-full bg-amber-50 text-amber-800 ring-1 ring-amber-200 text-xs sm:text-sm font-semibold px-4 py-2 mt-1">
            המחירים בבנייה. חבילה בתשלום מתחילה אחרי שנחזור אליכם עם המחיר ופרטי התשלום, ועד אז הפרופיל נפתח בחבילה החינמית.
          </p>
        </div>

        <PackageCards selected={pick} onSelect={setPick} />

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            disabled={pick === null}
            onClick={() => pick !== null && confirm(pick)}
            className="h-12 px-10 rounded-full bg-burgundy-500 hover:bg-burgundy-600 text-white text-sm font-bold disabled:opacity-50"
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
      <div dir="rtl" className="rounded-full bg-white shadow-card px-5 py-3 flex items-center justify-between gap-3 text-sm">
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
