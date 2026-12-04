/* eslint-disable */
// Server-only: tells a candidate something by email, and also by SMS when they switched it on.
import { sendMail } from '@/lib/server/notify'
import { sendSms, toSmsNumber } from '@/lib/server/sms'

export type CandidateEvent = 'mutual' | 'fee' | 'newProposals' | 'matchOpened' | 'interestReceived'

interface Content {
  subject: string
  lines: string[]
  path: string
  sms: string
}

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://bonim-olamot-zoco.vercel.app'

const CONTENT: Record<CandidateEvent, (vars: Record<string, string>) => Content> = {
  mutual: () => ({
    subject: 'יש עניין הדדי',
    lines: ['שני הצדדים סימנו עניין בהצעה.', 'ההצעה מופיעה עכשיו ב"ההצעות שקיבלתי", ושדכן/ית יצטרף/תצטרף ויעדכן/תעדכן.'],
    path: '/he/personal#received',
    sms: 'בונים עולמות: יש עניין הדדי בהצעה. היא מופיעה עכשיו ב"ההצעות שקיבלתי" ושדכן/ית ייצור קשר.',
  }),
  interestReceived: () => ({
    subject: 'יש מי שמתעניין בך',
    lines: ['מועמד/ת הביע/ה עניין בך.', 'היכנס/י להתאמות. אם גם את/ה מעוניין/ת, לחצ/י "מעוניין/ת" והשידוך יתקדם.'],
    path: '/he/personal#matches',
    sms: `בונים עולמות: יש מי שמתעניין בך. היכנס/י להתאמות: ${SITE}/he/personal#matches`,
  }),
  fee: (v) => ({
    subject: 'עדכון בנושא דמי שידוך',
    lines: [
      `${v.who || 'השדכן/ית'} מצא/ה עבורך שידוך שנראה מתאים, נשלח אליך סכום שצריך לאשר על מנת להתקדם עד לסגירת הווארט בעז"ה: ${v.money}.`,
      'הסכום הוא רק לאישור בתחילת הדרך, התשלום - עד שבוע לאחר סגירת ווארט/אירוסין.',
      'נא להיכנס לאזור האישי כדי לראות ולאשר.',
    ],
    path: '/he/personal#received',
    sms: `בונים עולמות: נשלח אליך סכום לאישור (${v.money}). התשלום עד שבוע אחרי סגירת הווארט/אירוסין. פרטים באזור האישי: ${SITE}/he/personal#received`,
  }),
  matchOpened: (v) => ({
    subject: 'שדכן/ית פתח/ה עבורך הצעה',
    lines: [`${v.who || 'שדכן/ית'} פתח/ה עבורך הצעת שידוך.`, 'אפשר להיכנס ולראות אותה באזור "ההצעות שקיבלתי".'],
    path: '/he/personal#received',
    sms: `בונים עולמות: שדכן/ית פתח/ה עבורך הצעה. ${SITE}/he/personal#received`,
  }),
  newProposals: (v) => ({
    subject: 'יש הצעות חדשות בשבילך',
    lines: [`נוספו ${v.count} הצעות חדשות בעוזר החכם.`, 'אפשר להיכנס ולראות אותן.'],
    path: '/he/smart-match',
    sms: `בונים עולמות: נוספו ${v.count} הצעות חדשות בשבילך. ${SITE}/he/smart-match`,
  }),
}

/**
 * The email is always sent. The SMS goes only to someone who switched on "receive SMS" (at
 * registration or in the personal area), to the phone number they gave.
 */
export async function notifyCandidate(
  admin: any,
  profileId: string,
  event: CandidateEvent,
  vars: Record<string, string> = {},
): Promise<{ email: boolean; sms: boolean }> {
  let answers: Record<string, string> | null = null
  for (const table of ['male_registrations', 'female_registrations']) {
    const { data } = await admin.from(table).select('answers').eq('profile_id', profileId).maybeSingle()
    if (data) { answers = data.answers ?? {}; break }
  }
  if (!answers) return { email: false, sms: false }

  const c = CONTENT[event](vars)
  const email = answers.email ? await sendMail(answers.email, c.subject, c.lines, c.path) : false

  let sms = false
  if (answers.notifySms === '1') {
    const number = toSmsNumber(answers.phone)
    if (number) sms = await sendSms(number, c.sms)
  }
  return { email, sms }
}
