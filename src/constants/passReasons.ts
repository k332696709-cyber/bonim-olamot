// Why a candidate says "not now" to a proposal. The reason is required, and the smart assistant
// uses it to adjust the next proposals.
export const PASS_REASONS = [
  { code: 'age_young', he: 'צעיר מדי', en: 'Too young' },
  { code: 'age_old', he: 'מבוגר מדי', en: 'Too old' },
  { code: 'far', he: 'גר רחוק מדי', en: 'Lives too far' },
  { code: 'style_open', he: 'יותר פתוח ממה שאני מחפש', en: 'More open than I am looking for' },
  { code: 'style_conservative', he: 'יותר שמור ממה שאני מחפש', en: 'More conservative than I am looking for' },
  { code: 'work_study', he: 'עיסוק או לימודים לא מתאימים', en: 'Occupation or studies do not fit' },
  { code: 'community', he: 'קהילה או עדה לא מתאימה', en: 'Community does not fit' },
  { code: 'marital', he: 'מצב משפחתי לא מתאים', en: 'Family status does not fit' },
  { code: 'other', he: 'אחר (חובה לפרט)', en: 'Other (please explain)' },
] as const

/**
 * The reason as it reads for these two people: `other` is the gender of the person proposed and `me` the gender
 * of the one answering. For a woman looking at a man: "יותר פתוח ממה שאני מחפשת".
 */
export function passReasonLabel(code: string, he: string, other: 'male' | 'female', me: 'male' | 'female'): string {
  const o = other === 'female'
  const m = me === 'female'
  switch (code) {
    case 'age_young': return o ? 'צעירה מדי' : 'צעיר מדי'
    case 'age_old': return o ? 'מבוגרת מדי' : 'מבוגר מדי'
    case 'far': return o ? 'גרה רחוק מדי' : 'גר רחוק מדי'
    case 'style_open': return `${o ? 'יותר פתוחה' : 'יותר פתוח'} ממה שאני ${m ? 'מחפשת' : 'מחפש'}`
    case 'style_conservative': return `${o ? 'יותר שמורה' : 'יותר שמור'} ממה שאני ${m ? 'מחפשת' : 'מחפש'}`
    default: return he
  }
}

export type PassReason = (typeof PASS_REASONS)[number]['code']
export const PASS_REASON_CODES: string[] = PASS_REASONS.map((r) => r.code)
