// Policy wording shared by the terms page and the homepage FAQ, so both say exactly the same thing.
// Only what the owner decided is published here. Everything undecided is in PENDING_POLICIES below.

/** The matchmaking fee: one wording everywhere. There is no price range: the matchmaker decides per side. */
export const FEE_RULES_HE = [
  'דמי השידוך הם החלטת השדכן או השדכנית לכל צד, והסכום יכול להיות שונה בין תיק לתיק.',
  'השדכן או השדכנית שולחים את הסכום לשני הצדדים לאישור לפני ההצעה הראשונה.',
  'אחרי שנתנו אישור שני הצדדים, הסכום ננעל במערכת. השדכן או השדכנית לא יכולים לשנות אותו באמצע השידוך. שינוי אפשרי רק בהסכמה חדשה ומפורשת של שני הצדדים.',
  'התשלום עד שבוע אחרי הווארט או האירוסין.',
]
export const FEE_RULES_EN = [
  'The matchmaking fee is the matchmaker’s decision for each side, and the amount may differ from one file to another.',
  'The matchmaker sends the amount to both sides for approval before the first proposal.',
  'Once both sides approve, the amount is locked in the system. The matchmaker cannot change it in the middle of the match. A change is possible only with a new, explicit agreement of both sides.',
  'Payment is due up to one week after the vort or the engagement.',
]

/** One short answer for the FAQ. */
export const FEE_SHORT_HE = 'דמי השידוך הם החלטת השדכן או השדכנית לכל צד, ונשלחים לשני הצדדים לאישור לפני ההצעה הראשונה. אחרי שנתנו אישור שני הצדדים הסכום ננעל. התשלום עד שבוע אחרי הווארט או האירוסין.'
export const FEE_SHORT_EN = 'The fee is the matchmaker’s decision for each side and is sent to both sides for approval before the first proposal. Once both approve, the amount is locked. Payment is due up to one week after the vort or the engagement.'

/** Freeze and closing a match, for people on a paid package. */
export const FREEZE_HE = 'הקפאה בקשר רציני: מותרת פעם אחת, עד חודש. החיוב החודשי נעצר, תקופת החבילה מתארכת באותו אורך, ולא נשלחות הצעות חדשות.'
export const FREEZE_EN = 'Freeze during a serious relationship: allowed once, for up to one month. The monthly charge stops, the package period is extended by the same length, and no new proposals are sent.'
export const CLOSING_HE = 'סגירת ווארט: החיוב החודשי נעצר. במסלול החד-פעמי, היתרה בעבור החודשים המלאים שנותרו מקוזזת מדמי השידוך של אותו צד. סכום עודף מעבר לדמי השידוך פוקע.'
export const CLOSING_EN = 'Closing a vort: the monthly charge stops. On the one-time track, the balance for the full months remaining is deducted from that side’s matchmaking fee. Any amount above the matchmaking fee expires.'

/**
 * TODO(owner): decisions still open with the advisor. Do NOT publish as final wording and do not invent binding text.
 * Cancellation and refund (the first item) is the main one. The terms page does not show these on purpose.
 * Once decided, put the final wording in `draftHe` (rename it) and render it in the terms page, section 3.
 */
export const PENDING_POLICIES: { key: string; titleHe: string; draftHe: string }[] = [
  {
    key: 'cancellation-refund',
    titleHe: 'ביטול והחזר',
    draftHe: 'טיוטה בלבד: החזר מלא לפני תחילת השירות. אחרי שיחת ההיכרות, החזר יחסי עבור חודשים מלאים שנותרו, פחות שירותים שכבר ניתנו.',
  },
  { key: 'late-cancel', titleHe: 'פגישה שלא בוטלה 24 שעות מראש', draftHe: '' },
  { key: 'no-response', titleHe: 'אי-מענה לאורך זמן', draftHe: '' },
  { key: 'renewal', titleHe: 'חידוש בתום ששת החודשים', draftHe: '' },
]

/** There is no fee range: the matchmaker decides per side. This only guards against typos. */
export const FEE_SANITY_MAX = 1_000_000
export const isValidFeeAmount = (n: number) => Number.isInteger(n) && n > 0 && n <= FEE_SANITY_MAX
export const FEE_INVALID_HE = 'יש להזין סכום תקין בשקלים.'
export const FEE_INVALID_EN = 'Enter a valid amount in shekels.'
export const FEE_LOCKED_HE = 'הסכום ננעל אחרי אישור שני הצדדים ואי אפשר לשנות אותו. שינוי אפשרי רק בהסכמה חדשה ומפורשת של שניהם.'
export const FEE_LOCKED_EN = 'The amount was locked once both sides approved and cannot be changed. A change needs a new, explicit agreement of both.'
