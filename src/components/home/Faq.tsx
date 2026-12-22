'use client'

import { useState } from 'react'
import { Reveal } from './Reveal'
import { FEE_SHORT_EN, FEE_SHORT_HE, FREEZE_EN, FREEZE_HE, CLOSING_EN, CLOSING_HE } from '@/constants/policies'

const ITEMS: { q: [string, string]; a: [string, string] }[] = [
  {
    q: ['האם כולם רואים את הפרטים שלי?', 'Can everyone see my details?'],
    a: ['לא. הפרטים המלאים נראים לשדכנים בלבד. מועמדים אחרים רואים רק מה שנחוץ להתאמה, ובלי טלפון, מייל ותאריך לידה.', 'No. Your full details are visible to matchmakers only. Other candidates see only what the match needs, without phone, email or date of birth.'],
  },
  {
    q: ['כמה עולה ההרשמה?', 'How much does registration cost?'],
    a: ['ההרשמה בחינם. מי שרוצה ליווי אישי בוחר אחת מארבע החבילות בזמן ההרשמה: ליווי אישי 540 ₪ חד-פעמי או 99 ₪ לחודש, ליווי מורחב וקהילה 890 ₪ או 190 ₪ לחודש, יהלום 2,190 ₪ או 390 ₪ לחודש, לתקופה של 6 חודשים. התשלום עדיין לא מחובר באתר, ולכן בחירה בחבילה בתשלום נשלחת כבקשה ולא מחייבים אותך.', 'Registration is free. Anyone who wants personal guidance picks one of four packages when registering: personal guidance 540 ₪ one-time or 99 ₪ a month, extended guidance and community 890 ₪ or 190 ₪ a month, Diamond 2,190 ₪ or 390 ₪ a month, for a period of 6 months. Online payment is not connected yet, so choosing a paid package sends a request and you are not charged.'],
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
    a: ['אתם בוחרים. אם בחרתם שהתמונה תוצג רק אחרי עניין הדדי, השדכנים והצד השני יראו אותה רק אז. אם בחרתם שלא תוצג, רק שדכנים יראו אותה, והצד השני אחרי עניין הדדי.', 'You choose. If you chose to show it only after mutual interest, matchmakers and the other side see it only then. If you chose not to show it, only matchmakers see it, and the other side after mutual interest.'],
  },
  {
    q: ['מה קורה אחרי שמילאתי את השאלון?', 'What happens after I finish the questionnaire?'],
    a: ['כשהשאלון מגיע ל-100% נפתח הפרופיל, ומתחילות להגיע הצעות מותאמות באזור האישי.', 'When the questionnaire reaches 100% your profile opens and matching suggestions start arriving in your personal area.'],
  },
  {
    q: ['איך נעשית ההתאמה?', 'How is the matching done?'],
    a: ['המערכת מדרגת את ההצעות לפי התאמה ומציגה רק התאמות גבוהות. אפשר לדייק אותן עם העוזר החכם.', 'The system ranks suggestions by compatibility and shows only high matches. You can refine them with the smart assistant.'],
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
    a: ['כן, בכל רגע מהאזור האישי. אם השידוך נסגר דרך האתר, אפשר למחוק רק אחרי ששילמתם את דמי השידוך והשדכן או השדכנית אישרו שהתקבלו.', 'Yes, at any time from your personal area. If your match closed through the site, you can delete only after the fee is paid and the matchmaker confirmed it was received.'],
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
          <h2 className="text-3xl sm:text-5xl text-navy-800 leading-tight">
            <span className="font-light">{he ? 'שאלות ' : 'Common '}</span>
            <span className="font-bold">{he ? 'נפוצות' : 'questions'}</span>
          </h2>
          <p className="text-navy-500 mt-3">{he ? 'תשובות קצרות לדברים שהכי שואלים.' : 'Short answers to what people ask most.'}</p>
        </div>

        <Reveal className="flex flex-col gap-3">
          {ITEMS.map((it, n) => {
            const on = open === n
            return (
              <div key={n} className={`rounded-2xl border transition-colors ${on ? 'bg-sand border-navy-100' : 'bg-white border-navy-100 hover:border-navy-300'}`}>
                <button
                  type="button" aria-expanded={on} onClick={() => setOpen(on ? null : n)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-start"
                >
                  <span className="font-semibold text-navy-800">{it.q[i]}</span>
                  <span
                    className="shrink-0 w-8 h-8 rounded-full bg-navy-800 text-white flex items-center justify-center text-lg leading-none transition-transform duration-300"
                    style={{ transform: on ? 'rotate(45deg)' : 'rotate(0deg)' }}
                    aria-hidden="true"
                  >+</span>
                </button>
                <div
                  className="grid transition-all duration-300 ease-out"
                  style={{ gridTemplateRows: on ? '1fr' : '0fr', opacity: on ? 1 : 0 }}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-navy-600 leading-relaxed">{it.a[i]}</p>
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
