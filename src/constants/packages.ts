// The four packages of "בונים עולמות". Each package includes everything in the one before it and adds more.
// Prices are not decided yet: the site shows "בבנייה" until they are.

export type PackageLevel = 1 | 2 | 3 | 4

export interface PackageInfo {
  level: PackageLevel
  nameHe: string
  nameEn: string
  taglineHe: string
  taglineEn: string
  /** Only what this package adds on top of the previous one (package 1 lists the basics). */
  addsHe: string[]
  addsEn: string[]
}

export const PRICE_PENDING_HE = 'בבנייה'
export const PRICE_PENDING_EN = 'Under construction'

/** How many days a VIP profile may go without a matchmaker's attention before a reminder pops up. */
export const CARE_INTERVAL_DAYS = 14

export const PACKAGES: PackageInfo[] = [
  {
    level: 1,
    nameHe: 'חבילה 1 · בסיס',
    nameEn: 'Package 1 · Basic',
    taglineHe: 'חינם. הכניסה לעולם השידוכים.',
    taglineEn: 'Free. Your way into matchmaking.',
    addsHe: [
      'פתיחת כרטיס רזומה',
      'מפת התאמות AI מהעוזר החכם',
      'עבודה מול שדכן: קבלת הצעות, שליחת הצעות והתכתבות',
      'שיחת התקדמות כשצריך',
      'מקומות לדייט: כניסה, חיפוש מקום וכתיבת ביקורות',
    ],
    addsEn: [
      'Open a profile card',
      'AI match map from the smart assistant',
      'Work with a matchmaker: receive and send proposals, and correspondence',
      'A progress call when needed',
      'Date places: browse, search and write reviews',
    ],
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
      'קידום והעדפה בהצעות ה-AI',
      'חיפוש יזום וליווי צמוד עד סגירת ווארט',
      'מקומות לדייט משודרגים: המלצות לפי ערים, ובחירת מקום לפי הקרבה בין שני הצדדים',
      'וובינרים וסדנאות חודשיות',
    ],
    addsEn: [
      'A VIP label on the profile',
      'An in-depth intro meeting with a matchmaker',
      'Profile writing and message polish',
      'Promotion and priority in AI suggestions',
      'Proactive search and close guidance until the engagement',
      'Upgraded date places: recommendations by city, and a place chosen by how close it is to both sides',
      'Monthly webinars and workshops',
    ],
  },
  {
    level: 3,
    nameHe: 'חבילה 3 · ליווי מורחב וקהילה',
    nameEn: 'Package 3 · Extended and community',
    taglineHe: 'רושם ראשוני, מנטור וחיבור חברתי.',
    taglineEn: 'First impression, a mentor and community.',
    addsHe: [
      'צילום תדמית טבעי לדייטים',
      'פגישה אישית עם מנטור או יועץ שידוכים',
      'גיבוש חודשי לפי סגנון וגיל',
    ],
    addsEn: [
      'A natural profile photo session',
      'A personal meeting with a mentor or matchmaking advisor',
      'A monthly gathering by style and age',
    ],
  },
  {
    level: 4,
    nameHe: 'חבילה 4 · יהלום',
    nameEn: 'Package 4 · Diamond',
    taglineHe: 'מעטפת מלאה, גם למשפחה.',
    taglineEn: 'The full package, for the family too.',
    addsHe: [
      'תווית VIP פלוס על הפרופיל',
      'סדרת פגישות עם מנטור או יועץ שידוכים',
      'צ׳ק-אין של 10 דקות אחרי דייט ראשון או שני',
      'ייעוץ והכוונה להורים',
      'המלצות על מדריכי חתנים וכלות',
    ],
    addsEn: [
      'A VIP plus label on the profile',
      'A series of meetings with a mentor or matchmaking advisor',
      'A 10-minute check-in after a first or second date',
      'Guidance and counselling for parents',
      'Recommendations for groom and bride guides',
    ],
  },
]

/** Normalises whatever the database returned into a valid level (anything unknown is the free package). */
export function packageLevel(v: unknown): PackageLevel {
  const n = Number(v)
  return n === 2 || n === 3 || n === 4 ? n : 1
}

/** Packages 2, 3 and 4 are "VIP": they get a label and a check-in every two weeks. */
export const isVip = (v: unknown) => packageLevel(v) >= 2
