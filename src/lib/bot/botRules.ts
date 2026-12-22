import { FREE_START_EN, FREE_START_HE, SUPPORT_SCOPE_EN, SUPPORT_SCOPE_HE } from '@/constants/packages'
import { CONTACT_DETAILS_EN, CONTACT_DETAILS_HE, OTHER_SIDE_SEES_EN, OTHER_SIDE_SEES_HE } from '@/constants/privacy'

export type BotAction = 'form_male' | 'form_female' | 'form_matchmaker' | 'contact' | null

export interface BotReply {
  reply: string
  action: BotAction
}

export const BOT_ACTIONS: BotAction[] = ['form_male', 'form_female', 'form_matchmaker', 'contact', null]

/** Facts the bot may state. Taken from the site's own pages; nothing else is promised. */
export const BOT_FACTS_HE = `בונים עולמות הוא ארגון שידוכים לקהילה החרדית בישראל.
תהליך: 1) הרשמה ויצירת פרופיל באמצעות שאלון מפורט. 2) שדכן או שדכנית סוקרים את הפרופיל ובודקים אילו מועמדים עשויים להתאים. 3) הצעת שידוך מוצגת לשני הצדדים בכבוד, וכל הכרעה היא בידי המועמד או המועמדת. 4) ליווי לפי החבילה שנבחרה. ${SUPPORT_SCOPE_HE} השירות מתחייב לתהליך ולליווי, לא למספר הצעות ולא לסגירת שידוך.
פרטיות: ${OTHER_SIDE_SEES_HE} ${CONTACT_DETAILS_HE}
הרשמה: יש טופס נפרד למיועדים ולמיועדות, וגם הרשמה לשדכנים ולשדכניות.
מחיר: ${FREE_START_HE} ליווי אישי הוא חבילות בתשלום שבוחרים בהרשמה, והתשלום עדיין לא מחובר באתר. לשאלות נוספות אפשר ליצור קשר דרך עמוד "צור קשר".`

export const BOT_FACTS_EN = `Bonim Olamot is a matchmaking organization serving the Haredi community in Israel.
Process: 1) Register and create a profile via a detailed questionnaire. 2) A matchmaker reviews the profile and checks which candidates may be a fit. 3) A proposal is presented to both sides with respect, and every decision belongs to the candidate. 4) Support according to the chosen package. ${SUPPORT_SCOPE_EN} The service commits to a process and support, not to a number of proposals or to closing a match.
Privacy: ${OTHER_SIDE_SEES_EN} ${CONTACT_DETAILS_EN}
Registration: separate forms for men and for women, plus matchmaker registration.
Price: ${FREE_START_EN} Personal guidance is paid packages chosen at registration, and online payment is not connected yet. For anything else, use the "Contact" page.`

const has = (t: string, words: string[]) => words.some((w) => t.includes(w))

/**
 * Rule-based answers. Used when no AI key is configured, and as the safety net
 * if the AI call fails. Always returns something useful.
 */
export function ruleReply(text: string, he: boolean): BotReply {
  const t = text.toLowerCase().trim()

  const female = has(t, ['מיועדת', 'בחורה', 'אישה', 'אשה', 'נערה', 'female', 'woman', 'girl', "i'm a woman", 'i am a woman'])
  const male = has(t, ['מיועד', 'בחור', 'גבר', 'male', ' man', 'boy', "i'm a man", 'i am a man'])
  const maleOnly = male && !female && !t.includes('מיועדת')

  if (has(t, ['שדכן', 'שדכנית', 'matchmaker']) && has(t, ['הצטרף', 'להצטרף', 'הרשמ', 'אני', 'join', 'register', 'am a'])) {
    return {
      action: 'form_matchmaker',
      reply: he
        ? 'כיף שיש רצון להצטרף לרשת השדכנים! הנה הטופס להרשמת שדכנים.'
        : 'Great that you want to join our matchmaker network! Here is the matchmaker registration form.',
    }
  }

  if (female && !maleOnly) {
    return {
      action: 'form_female',
      reply: he
        ? 'מעולה! הנה טופס ההרשמה למיועדות. זה שאלון הכרות מפורט, וכדאי להקדיש לו כמה דקות. אחרי השליחה נחזור אלייך בהקדם.'
        : 'Wonderful! Here is the registration form for women. It is a detailed questionnaire, so set aside a few minutes. We will get back to you soon after you submit.',
    }
  }
  if (maleOnly) {
    return {
      action: 'form_male',
      reply: he
        ? 'מעולה! הנה טופס ההרשמה למיועדים. זה שאלון הכרות מפורט, וכדאי להקדיש לו כמה דקות. אחרי השליחה נחזור אליך בהקדם.'
        : 'Wonderful! Here is the registration form for men. It is a detailed questionnaire, so set aside a few minutes. We will get back to you soon after you submit.',
    }
  }

  if (has(t, ['הרשמה', 'להירשם', 'טופס', 'שאלון', 'register', 'sign up', 'form', 'join'])) {
    return {
      action: null,
      reply: he
        ? 'בשמחה! יש טופס נפרד למיועדים ולמיועדות. איזה טופס לשלוח, למיועד או למיועדת?'
        : 'Happy to! There is a separate form for men and for women. Which one should I send you?',
    }
  }

  if (has(t, ['פרטיות', 'דיסקרט', 'סודיות', 'מידע אישי', 'privacy', 'discret', 'confidential'])) {
    return {
      action: null,
      reply: he
        ? `אנחנו שומרים על פרטי המועמדים. ${OTHER_SIDE_SEES_HE} ${CONTACT_DETAILS_HE}`
        : `We look after candidates’ details. ${OTHER_SIDE_SEES_EN} ${CONTACT_DETAILS_EN}`,
    }
  }

  if (has(t, ['איך זה עובד', 'איך עובד', 'תהליך', 'שלבים', 'how does', 'how it works', 'process', 'steps'])) {
    return {
      action: null,
      reply: he
        ? 'התהליך בארבעה שלבים: 1) הרשמה ויצירת פרופיל. 2) שדכן או שדכנית סוקרים את הפרופיל ובודקים אילו מועמדים עשויים להתאים. 3) הצעה מוצגת לשני הצדדים בכבוד, וההכרעה תמיד בידך. 4) ליווי לפי החבילה: ' + SUPPORT_SCOPE_HE + ' רוצה שאשלח לך את טופס ההרשמה?'
        : 'Four steps: 1) Register and create a profile. 2) A matchmaker reviews it and checks which candidates may be a fit. 3) A proposal is presented to both sides with respect, and the decision is always yours. 4) Support by package: ' + SUPPORT_SCOPE_EN + ' Shall I send you the registration form?',
    }
  }

  if (has(t, ['מחיר', 'עלות', 'עולה', 'כמה עולה', 'תשלום', 'חינם', 'price', 'cost', 'how much', 'fee', 'free'])) {
    return {
      action: 'contact',
      reply: he
        ? `${FREE_START_HE} ליווי אישי מתחיל בחבילות בתשלום, ובוחרים אותן בהרשמה. התשלום עדיין לא מחובר באתר. פרטים נוספים אפשר לברר דרך עמוד צור קשר.`
        : `${FREE_START_EN} Personal guidance starts with the paid packages, chosen when you register. Online payment is not connected yet. For more details, use the Contact page.`,
    }
  }

  if (has(t, ['שדכן', 'שדכנית', 'matchmaker'])) {
    return {
      action: null,
      reply: he
        ? 'שדכנים ושדכניות סוקרים כל פרופיל ומתאימים מועמדים בראייה מקצועית. מי שהוא שדכן או שדכנית ורוצה להצטרף, יכול לכתוב לי “אני שדכנית” ואשלח את הטופס.'
        : 'Matchmakers review every profile and match candidates with professional insight. If you are a matchmaker and want to join, tell me “I’m a matchmaker” and I’ll send the form.',
    }
  }

  if (has(t, ['צור קשר', 'טלפון', 'וואטסאפ', 'מייל', 'לדבר', 'נציג', 'contact', 'phone', 'whatsapp', 'email', 'talk to', 'human'])) {
    return {
      action: 'contact',
      reply: he
        ? 'בשמחה. אפשר ליצור איתנו קשר בוואטסאפ, בטלפון או במייל דרך עמוד צור קשר.'
        : 'Of course. You can reach us by WhatsApp, phone or email via the Contact page.',
    }
  }

  if (has(t, ['שלום', 'היי', 'בוקר טוב', 'ערב טוב']) || /\b(hello|hi|hey|shalom)\b/.test(t)) {
    return {
      action: null,
      reply: he
        ? 'שלום! אני העוזר של בונים עולמות. אפשר לשאול אותי על התהליך והפרטיות, ואפשר לשלוח לך את טופס ההרשמה. איזה טופס לשלוח, למיועד או למיועדת?'
        : 'Hello! I’m the Bonim Olamot assistant. Ask me about the process and privacy, and I can send you the registration form. Who is looking for a match?',
    }
  }

  return {
    action: null,
    reply: he
      ? 'לא בטוח שהבנתי. אפשר לשאול אותי איך התהליך עובד, על פרטיות, או לבחור הרשמה למיועד או למיועדת.'
      : 'I’m not sure I got that. You can ask how the process works, about privacy, or choose registration for men or women.',
  }
}
