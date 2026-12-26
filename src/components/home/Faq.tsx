'use client'

import { useState } from 'react'
import { Reveal } from './Reveal'
import { CONTACT_DETAILS_EN, CONTACT_DETAILS_HE, DELETE_ACCOUNT_EN, DELETE_ACCOUNT_HE, OTHER_SIDE_SEES_EN, OTHER_SIDE_SEES_HE } from '@/constants/privacy'
import { FREE_START_EN, FREE_START_HE, PACKAGES, PACKAGE_PERIOD_MONTHS, packagePriceParts } from '@/constants/packages'
import { FEE_SHORT_EN, FEE_SHORT_HE, FREEZE_EN, FREEZE_HE, CLOSING_EN, CLOSING_HE } from '@/constants/policies'

// The paid packages, written from the single source of prices (constants/packages.ts), with the total for the period.
const [, P2, P3, P4] = PACKAGES
const priceHe = (p: typeof P2) => { const x = packagePriceParts(p, true); return `${x.monthly} ${x.unit} בהתחייבות לחצי שנה (סה״כ ${x.total}), או ${x.oneTimeAmount} חד-פעמי לחצי שנה` }
const priceEn = (p: typeof P2) => { const x = packagePriceParts(p, false); return `${x.monthly} ${x.unit} with a half-year commitment (${x.total} in total), or ${x.oneTimeAmount} one-time for half a year` }

const ITEMS: { q: [string, string]; a: [string, string] }[] = [
  {
    q: ['האם כולם רואים את הפרטים שלי?', 'Can everyone see my details?'],
    a: [`לא. הפרטים המלאים נראים לשדכנים בלבד. ${OTHER_SIDE_SEES_HE} ${CONTACT_DETAILS_HE} הטבלה המלאה במדיניות הפרטיות.`, `No. Your full details are visible to matchmakers only. ${OTHER_SIDE_SEES_EN} ${CONTACT_DETAILS_EN} The full table is in the privacy policy.`],
  },
  {
    q: ['כמה עולה ההרשמה?', 'How much does registration cost?'],
    a: [
      `${FREE_START_HE} מי שרוצה ליווי אישי בוחר חבילה בתשלום בזמן ההרשמה, לתקופה של ${PACKAGE_PERIOD_MONTHS} חודשים: ליווי אישי ${priceHe(P2)}; ליווי מורחב וקהילה ${priceHe(P3)}; יהלום ${priceHe(P4)}. התשלום עדיין לא מחובר באתר, ולכן בחירה בחבילה בתשלום נשלחת כבקשה ולא מחייבים אותך.`,
      `${FREE_START_EN} Anyone who wants personal guidance picks a paid package when registering, for a period of ${PACKAGE_PERIOD_MONTHS} months: personal guidance ${priceEn(P2)}; extended guidance and community ${priceEn(P3)}; Diamond ${priceEn(P4)}. Online payment is not connected yet, so choosing a paid package sends a request and you are not charged.`,
    ],
  },
  {
    q: ['האם אני חייב להעלות תמונה?', 'Do I have to upload a photo?'],
    a: ['לא חובה. אבל פרופיל בלי תמונה מקבל ערך נמוך יותר, וכדאי להעלות.', 'It is not required. But a profile without a photo is rated lower, so we recommend adding one.'],
  },
  {
    q: ['מי מאשר את התמונה ומתי היא מוצגת?', 'Who approves my photo, and when is it shown?'],
    a: ['מנהל האתר בודק כל תמונה לפני שהיא מוצגת. רק אחרי שהאישור ניתן, התמונה מוצגת לפי הגדרות הפרטיות שבחרתם.', 'The site administrator reviews every photo before it is shown. Only once it is approved is it shown, according to the privacy setting you chose.'],
  },
  {
    q: ['מי רואה את התמונה שלי?', 'Who sees my photo?'],
    a: ['אתם בוחרים. כברירת מחדל התמונה מוצגת לצד השני בהצעה, אחרי שמנהל האתר אישר אותה. אם בחרתם להסתיר אותה עד עניין הדדי, הצד השני יראה אותה רק כששני הצדדים סימנו עניין. שדכנים רואים תמונה שאושרה בכל מקרה.', 'You choose. By default your photo is shown to the other side in a proposal, once the site administrator has approved it. If you chose to hide it until mutual interest, the other side sees it only when both sides have marked interest. Matchmakers see an approved photo either way.'],
  },
  {
    q: ['מה קורה אחרי שמילאתי את השאלון?', 'What happens after I finish the questionnaire?'],
    a: ['כשהשאלון מגיע ל-100% נפתח הפרופיל, ומתחילות להגיע הצעות מותאמות באזור האישי.', 'When the questionnaire reaches 100% your profile opens and matching suggestions start arriving in your personal area.'],
  },
  {
    q: ['איך נעשית ההתאמה?', 'How is the matching done?'],
    a: ['המערכת מדרגת את ההצעות לפי הקריטריונים שמילאתם ומציגה קודם את אלה שנראות מתאימות יותר. הדירוג הוא הערכה ולא הבטחה, ואפשר לדייק אותו עם העוזר החכם.', 'The system ranks suggestions by the criteria you filled in and shows the ones that look like a better fit first. The ranking is an estimate, not a promise, and you can refine it with the smart assistant.'],
  },
  {
    q: ['האם העוזר החכם מחליף שדכן?', 'Does the smart assistant replace a matchmaker?'],
    a: ['לא. העוזר מדייק הצעות ועונה על שאלות. כשיש עניין הדדי, שדכן או שדכנית נכנסים לתמונה.', 'No. The assistant refines suggestions and answers questions. When interest is mutual, a matchmaker steps in.'],
  },
  {
    q: ['כמה עולים דמי השידוך, ומתי משלמים?', 'What is the matchmaking fee, and when is it paid?'],
    a: [FEE_SHORT_HE, FEE_SHORT_EN],
  },
  {
    q: ['מה קורה אם אני בקשר רציני או סוגר ווארט, ואני בחבילה בתשלום?', 'What if I am in a serious relationship or close a vort while on a paid package?'],
    a: [FREEZE_HE + ' ' + CLOSING_HE, FREEZE_EN + ' ' + CLOSING_EN],
  },
  {
    q: ['האם אפשר למחוק את החשבון?', 'Can I delete my account?'],
    a: [DELETE_ACCOUNT_HE, DELETE_ACCOUNT_EN],
  },
]

/** Short questions and short answers; one opens at a time. */
export function Faq({ he }: { he: boolean }) {
  const [open, setOpen] = useState<number | null>(null)
  const i = he ? 0 : 1

  return (
    <section className="px-4 py-20 sm:py-28 bg-white" dir={he ? 'rtl' : 'ltr'}>
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-5xl text-forest-800 leading-tight">
            <span className="font-light">{he ? 'שאלות' : 'Common'}</span>{' '}
            <span className="font-bold">{he ? 'נפוצות' : 'questions'}</span>
          </h2>
          <p className="text-forest-500 mt-3">{he ? 'תשובות קצרות לדברים שהכי שואלים.' : 'Short answers to what people ask most.'}</p>
        </div>

        <Reveal className="flex flex-col gap-3">
          {ITEMS.map((it, n) => {
            const on = open === n
            return (
              <div key={n} className={`rounded-2xl border transition-colors ${on ? 'bg-sand border-forest-100' : 'bg-white border-forest-100 hover:border-forest-300'}`}>
                <button
                  type="button" aria-expanded={on} onClick={() => setOpen(on ? null : n)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-start"
                >
                  <span className="font-semibold text-forest-800">{it.q[i]}</span>
                  <span
                    className="shrink-0 w-8 h-8 rounded-full bg-forest-800 text-white flex items-center justify-center text-lg leading-none transition-transform duration-300"
                    style={{ transform: on ? 'rotate(45deg)' : 'rotate(0deg)' }}
                    aria-hidden="true"
                  >+</span>
                </button>
                <div
                  className="grid transition-all duration-300 ease-out"
                  style={{ gridTemplateRows: on ? '1fr' : '0fr', opacity: on ? 1 : 0 }}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-forest-600 leading-relaxed">{it.a[i]}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </Reveal>
      </div>
    </section>
  )
}
