// How a candidate answers a proposal, and the one status the matchmaker sees for the two answers together.

export type ProposalResponse = 'interested' | 'more_info' | 'declined'
export const RESPONSES: ProposalResponse[] = ['interested', 'more_info', 'declined']

export const isResponse = (v: unknown): v is ProposalResponse => RESPONSES.includes(v as ProposalResponse)

export const RESPONSE_LABEL: Record<ProposalResponse, { he: string; en: string }> = {
  interested: { he: 'מעוניינים', en: 'Interested' },
  more_info: { he: 'מבקשים מידע נוסף', en: 'Need more information' },
  declined: { he: 'לא מעוניינים', en: 'Not interested' },
}

/** The gendered wording for what the matchmaker sees next to one side ("woman" side / "man" side). */
export const SIDE_RESPONSE_LABEL: Record<'female' | 'male', Record<ProposalResponse, string>> = {
  female: { interested: 'מעוניינת', more_info: 'מבקשת מידע נוסף', declined: 'לא מעוניינת' },
  male: { interested: 'מעוניין', more_info: 'מבקש מידע נוסף', declined: 'לא מעוניין' },
}

export type ProposalStatus = 'waiting' | 'both_interested' | 'one_declined'

/**
 * The status for the matchmaker:
 *  - someone declined → "one_declined" (the proposal is off, even if the other side said yes);
 *  - both interested → "both_interested";
 *  - anything else (no answer yet, or a request for more information) → "waiting".
 */
export function proposalStatus(female: ProposalResponse | null | undefined, male: ProposalResponse | null | undefined): ProposalStatus {
  if (female === 'declined' || male === 'declined') return 'one_declined'
  if (female === 'interested' && male === 'interested') return 'both_interested'
  return 'waiting'
}

export const STATUS_LABEL: Record<ProposalStatus, { he: string; en: string }> = {
  waiting: { he: 'ממתינה לתגובה', en: 'Waiting for a response' },
  both_interested: { he: 'שני הצדדים מעוניינים', en: 'Both sides are interested' },
  one_declined: { he: 'אחד הצדדים הוריד', en: 'One side withdrew' },
}
