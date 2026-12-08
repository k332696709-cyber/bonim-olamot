// Where a proposed match goes against what one of the two wrote in the questionnaire. A matchmaker sees these
// as bright red warnings next to the match percentage; they do not block anything (the matchmaker decides).
import { ageFits, cityIs, citiesRejected, groupsMentioned, groupsOf, GROUP_LABELS, parseAgeRange } from '@/lib/matchmaking/preferences'
import { planViolations, wishViolations } from '@/lib/matchmaking/answerRules'

type Answers = Record<string, string>

export interface Side {
  gender: 'male' | 'female'
  age: number
  city: string
  /** Community, edah and Hasidic court in one text. */
  text: string
  answers: Answers
}

const WORD = { male: 'המיועד', female: 'המיועדת' } as const

const WISH_TEXT: Record<string, string> = {
  style: 'הסגנון',
  clothing: 'סגנון הלבוש',
  headcover: 'כיסוי הראש',
  hat: 'הכובע',
  tech: 'הגישה לטכנולוגיה',
  living: 'רמת החיים',
}
const PLAN_TEXT: Record<string, string> = {
  torah: 'לימוד התורה אחרי החתונה',
  kids: 'מספר הילדים',
  place: 'המקום לגור בו אחרי החתונה (ישראל או חו"ל)',
}

/** One direction: what `seeker` asked for, against who `target` is. */
function oneWay(seeker: Side, target: Side): string[] {
  const who = WORD[seeker.gender]
  const out: string[] = []
  const a = seeker.answers
  const b = target.answers

  const m = seeker.gender === 'male'
  const asked = m ? 'ביקש' : 'ביקשה'
  const wrote = m ? 'כתב' : 'כתבה'
  const wants = m ? 'מעוניין' : 'מעוניינת'

  const range = parseAgeRange(a.ageRange)
  if (range && target.age && (target.age < range[0] || target.age > range[1])) {
    out.push(`הגיל לא תואם את הדרישה של ${who}: ${m ? 'הוא' : 'היא'} ${asked} גיל ${range[0]} עד ${range[1]}, והצד השני בגיל ${target.age}.`)
  }

  if (target.city && cityIs(target.city, citiesRejected(a))) {
    out.push(`${who} ${wrote} שעיר המגורים ${target.city} לא מתאימה ${m ? 'לו' : 'לה'}.`)
  }

  const sought = groupsMentioned(a.edahSought ?? '')
  const notSuitable = groupsMentioned(a.notSuitable ?? '')
  const theirs = groupsOf(target.text)
  if (theirs.size > 0) {
    const bad = new Set<string>()
    theirs.forEach((g) => {
      if (sought.rejected.has(g) || notSuitable.wanted.has(g) || notSuitable.rejected.has(g)) bad.add(g)
    })
    bad.forEach((g) => out.push(`${who} ${m ? 'אינו' : 'אינה'} ${wants} בעדה או בזרם הזה: ${GROUP_LABELS[g] ?? g}.`))
    const wanted = Array.from(sought.wanted)
    if (bad.size === 0 && !sought.open && wanted.length > 0 && !wanted.some((g) => theirs.has(g))) {
      out.push(`${who} ${asked} עדה או זרם אחר (${wanted.map((g) => GROUP_LABELS[g] ?? g).join(', ')}).`)
    }
  }

  wishViolations(a, seeker.gender, b).forEach((k) => out.push(`${WISH_TEXT[k]} של הצד השני לא תואם למה ש${who} ${asked}.`))
  return out
}

/** Everything in the match that goes against a stated requirement, from both sides. */
export function requirementViolations(me: Side, other: Side): string[] {
  const list = [...oneWay(me, other), ...oneWay(other, me)]
  planViolations(me.answers, other.answers).forEach((k) => list.push(`${PLAN_TEXT[k]}: התשובות של שני הצדדים רחוקות זו מזו.`))
  return Array.from(new Set(list))
}
