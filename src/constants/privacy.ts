// What other people see, in ONE place. The privacy policy, the terms and the FAQ all take their wording
// from here, so they cannot contradict each other. It describes what the code actually does:
//  - a proposal shows the other side a card (src/lib/server/received.ts, proposalDetail.ts);
//  - phone, email and WhatsApp are never part of that card, and the site never shows them to another candidate;
//  - the names and phones of people who can be asked about a candidate appear only after mutual interest;
//  - photos appear unless their owner chose to keep them private until mutual interest.
// If the product changes, change this file first.

export interface VisibilityRow {
  he: string
  en: string
  /** The other side, in a proposal, before both are interested. */
  other: [string, string]
  /** The other side, after both marked interest. */
  mutual: [string, string]
  /** Matchmakers approved by the administrator. */
  staff: [string, string]
}

const YES: [string, string] = ['כן', 'Yes']
const NO: [string, string] = ['לא', 'No']

export const VISIBILITY_ROWS: VisibilityRow[] = [
  { he: 'שם פרטי ושם משפחה', en: 'First and last name', other: YES, mutual: YES, staff: YES },
  { he: 'גיל, עיר, עדה, עיסוק וסגנון', en: 'Age, city, community, occupation and style', other: YES, mutual: YES, staff: YES },
  { he: 'כרטיס ההיכרות (תשובות השאלון)', en: 'The profile card (questionnaire answers)', other: ['כן, בלי המידע הרפואי והנפשי', 'Yes, without the medical and psychological details'], mutual: ['כן, בלי המידע הרפואי והנפשי', 'Yes, without the medical and psychological details'], staff: ['כן, כולל מידע רגיש אם נמסר', 'Yes, including sensitive details if given'] },
  { he: 'תמונות', en: 'Photos', other: ['כן, אלא אם בחרתם להסתיר עד עניין הדדי', 'Yes, unless you chose to hide them until mutual interest'], mutual: YES, staff: YES },
  { he: 'תאריך לידה', en: 'Date of birth', other: NO, mutual: NO, staff: YES },
  { he: 'טלפון, מייל ווטסאפ', en: 'Phone, email and WhatsApp', other: ['לא. האתר לא מציג אותם', 'No. The site does not show them'], mutual: ['לא באתר. מועברים בליווי שדכן או שדכנית', 'Not on the site. Passed on with a matchmaker’s guidance'], staff: YES },
  { he: 'שמות וטלפונים של מי שאפשר לברר אצלם', en: 'Names and phones of people who can be asked about you', other: NO, mutual: YES, staff: YES },
]

export const VISIBILITY_NOTES_HE = [
  'תמונה שעדיין לא אושרה על ידי מנהל האתר: רק אתם והמנהל רואים אותה.',
  'שדכנים רואים פרטים במידה הנדרשת לשידוך, ומנהל האתר רואה את כל ההרשמות.',
]
export const VISIBILITY_NOTES_EN = [
  'A photo the site administrator has not approved yet: only you and the administrator see it.',
  'Matchmakers see details as needed for matchmaking, and the administrator sees all registrations.',
]

/** One sentence about what another candidate sees in a proposal. */
export const OTHER_SIDE_SEES_HE = 'מועמד אחר רואה בהצעה שם פרטי ושם משפחה, גיל, עיר, עדה, עיסוק וכרטיס היכרות בלי המידע הרפואי והנפשי, ותמונה אלא אם בחרתם להסתיר אותה עד עניין הדדי.'
export const OTHER_SIDE_SEES_EN = 'In a proposal another candidate sees your first and last name, age, city, community, occupation and a profile card without the medical and psychological details, and a photo unless you chose to hide it until mutual interest.'

/** One sentence about contact details. */
export const CONTACT_DETAILS_HE = 'הטלפון, המייל והווטסאפ שלכם לא מוצגים באתר לאף מועמד אחר, בשום שלב. פרטי קשר מועברים רק אחרי עניין הדדי, בליווי שדכן או שדכנית.'
export const CONTACT_DETAILS_EN = 'Your phone, email and WhatsApp are never shown on the site to another candidate, at any stage. Contact details are passed on only after mutual interest, with a matchmaker’s guidance.'

/** One sentence about deleting an account. */
export const DELETE_ACCOUNT_HE = 'מחיקת חשבון אפשרית בכל רגע מהאזור האישי: נמחקים הפרופיל, תשובות השאלון, התמונות וההתחברות, וגם הצעות והתעניינויות שקשורות אליכם. אם השידוך נסגר דרך האתר, אפשר למחוק רק אחרי ששולמו דמי השידוך והשדכן או השדכנית אישרו שהתקבלו. אפשר גם לבקש מחיקה בטלפון או במייל.'
export const DELETE_ACCOUNT_EN = 'You can delete your account at any time from your personal area: your profile, questionnaire answers, photos and login are deleted, along with suggestions and interest involving you. If your match closed through the site, you can delete only after the fee is paid and the matchmaker confirmed it was received. You can also ask for deletion by phone or email.'
