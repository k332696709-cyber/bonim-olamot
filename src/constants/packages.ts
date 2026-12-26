// The four packages of "בונים עולמות": the single source for names, contents, prices and service limits.
// Each package includes everything in the one before it and adds more.
// There is NO online payment yet: choosing a paid package is a request that an admin approves by hand.

export type PackageLevel = 1 | 2 | 3 | 4

export interface PackagePrice {
  /** One-time price for the whole period, in shekels. */
  oneTime?: number
  /** Monthly price with a commitment for the whole period, in shekels. */
  monthly?: number
  /** Package 1 only: a one-time fee for activating the file, credited in full when upgrading within the period. */
  activation?: number
}

export interface PackageInfo {
  level: PackageLevel
  nameHe: string
  nameEn: string
  taglineHe: string
  taglineEn: string
  /** Only what this package adds on top of the previous one (package 1 lists the basics). */
  addsHe: string[]
  addsEn: string[]
  /** Three or four short lines for the cards on the home page. */
  shortHe: string[]
  shortEn: string[]
  price: PackagePrice
}

/** Every paid package covers this many months ("half a year" in the wording below). */
export const PACKAGE_PERIOD_MONTHS = 6

/** Package 1: a one-time fee for activating the file, credited in full on an upgrade within the period. */
export const ACTIVATION_FEE = 100

/**
 * The one true sentence about what is free and what is not. Use it, word for word, wherever the site says
 * that registration is free, so that no page says "free" without the activation fee next to it.
 */
export const FREE_START_HE = `הרשמה ופתיחת כרטיס חינם. הפעלת תיק: ${ACTIVATION_FEE} ₪ חד-פעמי, מזוכה במלואו בשדרוג תוך חצי שנה.`
export const FREE_START_EN = `Registration and opening a profile card are free. File activation: ${ACTIVATION_FEE} ₪ one-time, credited in full when you upgrade within half a year.`

/** One extra mentor meeting, beyond what a package includes, in shekels. */
export const EXTRA_MENTOR_MEETING_PRICE = 290

/** Safe wording for what a payment is for. Do not promise tax recognition or public-institution status here. */
export const PAYMENT_PURPOSE_HE = 'התשלום מיועד להמשך פעילות הארגון והליווי.'
export const DONATION_PURPOSE_HE = 'התרומה מיועדת להמשך הפעילות והליווי.'
export const DONATION_PURPOSE_EN = 'A donation goes toward continued activity and guidance.'
export const PAYMENT_PURPOSE_EN = 'The payment goes toward the organization’s continued activity and guidance.'

/** Shown wherever prices are shown, until payment is connected. */
export const PAYMENT_NOT_CONNECTED_HE = 'התשלום עדיין לא מחובר באתר. בחירה בחבילה בתשלום נשלחת כבקשה, ולא מחייבים אותך.'
export const PAYMENT_NOT_CONNECTED_EN = 'Online payment is not connected yet. Choosing a paid package sends a request, and you are not charged.'

/** How the service works in every package. The service promises a process and support, not results. */
export const SERVICE_LIMITS_HE = [
  'שיחת היכרות של 20 עד 30 דקות',
  'בדיקה יזומה אחת לשבועיים, עם עדכון גם כשאין הצעה',
  'שיחת התקדמות חודשית של 20 דקות',
  'פגישת מנטור נוספת מעבר לחבילה: 290 ₪',
]
export const SERVICE_LIMITS_EN = [
  'An introductory call of 20 to 30 minutes',
  'A proactive check-in every two weeks, with an update even when there is no proposal',
  'A monthly progress call of 20 minutes',
  'An extra mentor meeting beyond the package: 290 ₪',
]
export const SERVICE_PROMISE_HE = 'השירות מתחייב לתהליך וללוות אותך, ולא למספר הצעות ולא לסגירת שידוך.'
export const SERVICE_PROMISE_EN = 'The service commits to a process and support, not to a number of proposals or to closing a match.'

/** How long the support lasts: one wording everywhere (never "until the end" or "until the wedding"). */
export const SUPPORT_SCOPE_HE = 'הליווי נמשך עד תום החבילה או עד הווארט, המוקדם מביניהם.'
export const SUPPORT_SCOPE_EN = 'Support lasts until the end of the package or until the vort, whichever comes first.'

/** Equal respect for everyone; the scope of service and promotion follow the package. No promise of identical service. */
export const RESPECT_HE = 'כל מועמד ומועמדת זוכים ליחס מכבד ולשיח הוגן, ללא אפליה על בסיס מוצא או מצב כלכלי. היקף השירות נקבע לפי החבילה שנבחרה: חבילות גבוהות יותר כוללות עדיפות בבדיקה ובמענה, ותווית VIP או VIP פלוס. כך הוא מפורט בחבילות.'
export const RESPECT_EN = 'Every candidate gets respectful, fair treatment, without discrimination based on origin or financial status. The scope of service follows the chosen package: higher packages include priority in review and in answers, and a VIP or VIP plus label, as listed in the packages.'

/** How many days a VIP profile may go without a matchmaker's attention before a reminder pops up. */
export const CARE_INTERVAL_DAYS = 14

export const PACKAGES: PackageInfo[] = [
  {
    level: 1,
    nameHe: 'חבילה 1 · בסיס',
    nameEn: 'Package 1 · Basic',
    taglineHe: 'הרשמה ופתיחת כרטיס חינם. הכניסה לעולם השידוכים.',
    taglineEn: 'Registration and a profile card are free. Your way into matchmaking.',
    addsHe: [
      'פתיחת כרטיס רזומה',
      'מפת התאמות AI מהעוזר החכם',
      'עבודה מול שדכן: קבלת הצעות, שליחת הצעות והתכתבות',
      'שיחת התקדמות חודשית של 20 דקות',
      'מקומות לדייט: כניסה, חיפוש מקום וכתיבת ביקורות',
    ],
    addsEn: [
      'Open a profile card',
      'AI match map from the smart assistant',
      'Work with a matchmaker: receive and send proposals, and correspondence',
      'A monthly progress call of 20 minutes',
      'Date places: browse, search and write reviews',
    ],
    shortHe: ['כרטיס רזומה ומפת התאמות AI', 'עבודה מול שדכן: הצעות והתכתבות', 'שיחת התקדמות חודשית של 20 דקות', 'מקומות לדייט: חיפוש וביקורות'],
    shortEn: ['Profile card and AI match map', 'Work with a matchmaker: proposals and messages', 'A monthly 20-minute progress call', 'Date places: search and reviews'],
    price: { activation: ACTIVATION_FEE },
  },
  {
    level: 2,
    nameHe: 'חבילה 2 · ליווי אישי',
    nameEn: 'Package 2 · Personal guidance',
    taglineHe: 'שדכן או שדכנית אישיים שמנהלים את התיק.',
    taglineEn: 'A personal matchmaker who runs your file.',
    addsHe: [
      'תווית VIP על הפרופיל',
      'פגישת היכרות ואפיון עומק עם שדכן או שדכנית',
      'בניית פרופיל ודיוק מסרים',
      'עדיפות בבדיקה האנושית ובהצגה לשדכנים; ההתאמה לפי קריטריונים',
      'חיפוש יזום ועדכון שוטף לאורך תקופת החבילה, עד סגירת ווארט או תום התקופה, המוקדם מביניהם',
      'מקומות לדייט משודרגים: המלצות לפי ערים, ובחירת מקום לפי הקרבה בין שני הצדדים',
      'וובינרים וסדנאות חודשיות',
    ],
    addsEn: [
      'A VIP label on the profile',
      'An in-depth intro meeting with a matchmaker',
      'Profile writing and message polish',
      'Priority in the human review and in being shown to matchmakers; matching follows your criteria',
      'Proactive search and regular updates through the package period, until a match closes or the period ends, whichever comes first',
      'Upgraded date places: recommendations by city, and a place chosen by how close it is to both sides',
      'Monthly webinars and workshops',
    ],
    shortHe: ['שדכן או שדכנית אישיים שמנהלים את התיק', 'תווית VIP, פגישת היכרות ובניית פרופיל', 'חיפוש יזום ועדכון שוטף עד סגירת ווארט', 'וובינרים וסדנאות חודשיות'],
    shortEn: ['A personal matchmaker who runs your file', 'VIP label, intro meeting and profile writing', 'Proactive search and regular updates', 'Monthly webinars and workshops'],
    price: { oneTime: 540, monthly: 99 },
  },
  {
    level: 3,
    nameHe: 'חבילה 3 · ליווי מורחב וקהילה',
    nameEn: 'Package 3 · Extended and community',
    taglineHe: 'רושם ראשוני, מנטור וחיבור חברתי.',
    taglineEn: 'First impression, a mentor and community.',
    addsHe: [
      'צילום תדמית טבעי לדייטים',
      'מפגש מנטור אחד, אישי, עם מנטור או יועץ שידוכים',
      'גיבוש חודשי לפי סגנון וגיל',
    ],
    addsEn: [
      'A natural profile photo session',
      'One personal mentor meeting with a mentor or matchmaking advisor',
      'A monthly gathering by style and age',
    ],
    shortHe: ['צילום תדמית טבעי לדייטים', 'מפגש מנטור אחד', 'גיבוש חודשי לפי סגנון וגיל'],
    shortEn: ['A natural profile photo session', 'One mentor meeting', 'A monthly gathering by style and age'],
    price: { oneTime: 890, monthly: 190 },
  },
  {
    level: 4,
    nameHe: 'חבילה 4 · יהלום',
    nameEn: 'Package 4 · Diamond',
    taglineHe: 'מעטפת מלאה, גם למשפחה.',
    taglineEn: 'The full package, for the family too.',
    addsHe: [
      'תווית VIP פלוס על הפרופיל',
      '4 מפגשי מנטור בסך הכול בחצי שנה (המפגש מחבילה 3 נספר בתוכם)',
      'צ׳ק-אין של 10 דקות אחרי דייט ראשון או שני',
      'מפגש ייעוץ הורים אחד, בהסכמת הבחור או הבחורה',
      'עדיפות במענה',
      'המלצות על מדריכי חתנים וכלות',
    ],
    addsEn: [
      'A VIP plus label on the profile',
      '4 mentor meetings in total over the six months (the one from package 3 counts among them)',
      'A 10-minute check-in after a first or second date',
      'One parents’ guidance meeting, with the candidate’s consent',
      'Priority in getting an answer',
      'Recommendations for groom and bride guides',
    ],
    shortHe: ['תווית VIP פלוס ועדיפות במענה', '4 מפגשי מנטור בחצי שנה', 'צ׳ק-אין אחרי דייט ראשון או שני', 'מפגש ייעוץ הורים אחד'],
    shortEn: ['VIP plus label and priority answers', '4 mentor meetings over six months', 'A check-in after a first or second date', 'One parents’ guidance meeting'],
    price: { oneTime: 2190, monthly: 390 },
  },
]

/**
 * The pieces of a package's price, worded once for the whole site. For a paid package the monthly price is the
 * headline (shown big), the half-year commitment always sits right next to it (small but readable, never hidden),
 * and the one-time price is the smaller alternative below. "Half a year" is PACKAGE_PERIOD_MONTHS (6) in words.
 */
export interface PackagePriceParts {
  /** Package 1 only: registration is free, and the file activation fee is the second line. */
  free?: { main: string; sub: string }
  /** The monthly price, e.g. "99 ₪" (shown big). */
  monthly?: string
  /** "a month", shown next to the monthly price. */
  unit?: string
  /** "Half-year commitment": always shown next to the monthly price. */
  commitment?: string
  /** The one-time amount on its own, e.g. "540 ₪". */
  oneTimeAmount?: string
  /** The one-time alternative as a line, e.g. "or 540 ₪ one-time for half a year". */
  oneTime?: string
  /** What the monthly track adds up to over the whole period, e.g. "594 ₪". */
  total?: string
}

export function packagePriceParts(pkg: PackageInfo, he: boolean): PackagePriceParts {
  const { oneTime, monthly, activation } = pkg.price
  const fmt = (n?: number) => `${(n ?? 0).toLocaleString('en-US')} ₪`
  if (activation !== undefined) {
    return he
      ? { free: { main: 'הרשמה וכרטיס חינם', sub: `הפעלת תיק: ${activation} ₪ חד-פעמי, מזוכה במלואו בשדרוג תוך חצי שנה` } }
      : { free: { main: 'Registration and card: free', sub: `File activation: ${activation} ₪ one-time, credited in full when you upgrade within half a year` } }
  }
  return {
    monthly: fmt(monthly),
    unit: he ? 'לחודש' : 'a month',
    commitment: he ? 'התחייבות לחצי שנה' : 'Half-year commitment',
    oneTimeAmount: fmt(oneTime),
    oneTime: he ? `או ${fmt(oneTime)} חד-פעמי לחצי שנה` : `or ${fmt(oneTime)} one-time for half a year`,
    // The monthly track is a commitment for the whole period, so its real price is the total for the period.
    total: fmt((monthly ?? 0) * PACKAGE_PERIOD_MONTHS),
  }
}

/**
 * The price of a package as plain text (terms, the FAQ, the assistant): a main line, and a second line with the
 * commitment, the total for the period and the one-time alternative. Cards use packagePriceParts instead.
 */
export function packagePriceLines(pkg: PackageInfo, he: boolean): { main: string; sub?: string } {
  const p = packagePriceParts(pkg, he)
  if (p.free) return p.free
  return he
    ? { main: `${p.monthly} ${p.unit}`, sub: `${p.commitment} (סה״כ ${p.total}), ${p.oneTime}` }
    : { main: `${p.monthly} ${p.unit}`, sub: `${p.commitment} (${p.total} in total), ${p.oneTime}` }
}

/** What the monthly track adds up to over the whole period, in shekels. */
export const packageMonthlyTotal = (pkg: PackageInfo) => (pkg.price.monthly ?? 0) * PACKAGE_PERIOD_MONTHS

/** Normalises whatever the database returned into a valid level (anything unknown is the free package). */
export function packageLevel(v: unknown): PackageLevel {
  const n = Number(v)
  return n === 2 || n === 3 || n === 4 ? n : 1
}

/** Packages 2, 3 and 4 are "VIP": they get a label and a check-in every two weeks. */
export const isVip = (v: unknown) => packageLevel(v) >= 2
