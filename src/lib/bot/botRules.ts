import {
  DONATION_PURPOSE_EN, DONATION_PURPOSE_HE, FREE_START_EN, FREE_START_HE, PACKAGES, PAYMENT_NOT_CONNECTED_EN, PAYMENT_NOT_CONNECTED_HE,
  SUPPORT_SCOPE_EN, SUPPORT_SCOPE_HE, packagePriceLines,
} from '@/constants/packages'
import { PHONE_NUMBER } from '@/constants/contact'
import { CONTACT_DETAILS_EN, CONTACT_DETAILS_HE, OTHER_SIDE_SEES_EN, OTHER_SIDE_SEES_HE } from '@/constants/privacy'

export type BotAction = 'form_male' | 'form_female' | 'form_matchmaker' | 'contact' | 'personal' | 'date_spots' | null

export interface BotReply {
  reply: string
  action: BotAction
}

export const BOT_ACTIONS: BotAction[] = ['form_male', 'form_female', 'form_matchmaker', 'contact', 'personal', 'date_spots', null]

/**
 * Tips and general advice (how to behave on a date, what to wear, what to talk about...) are NOT answered by this assistant.
 * They belong to the smart assistant in the personal area. The reply is fixed here so that it never depends on the model.
 */
export const ADVICE_REDIRECT_HE = 'הבנתי שמבקשים טיפים או עצות בנושא הזה. את זה אפשר לשאול בעוזר החכם באזור האישי. כאן אפשר לשאול על האתר, התהליך, הפרטיות, החבילות ומקומות לדייט.'
export const ADVICE_REDIRECT_EN = 'I understand you are asking for tips or advice on this. You can ask the smart assistant in the personal area. Here you can ask about the site, the process, privacy, the packages and date places.'

const ADVICE_WORDS = [
  'טיפ', 'עצה', 'עצות', 'להתנהג', 'מתנהגים', 'מה ללבוש', 'מה לומר', 'מה להגיד', 'על מה לדבר', 'על מה מדברים', 'נושאי שיחה', 'לעשות רושם',
  'איך להתכונן', 'איך מתכוננים', 'מה לשאול בדייט', 'שאלות לדייט',
  'tips', 'advice', 'what to wear', 'what to say', 'how to behave', 'conversation topics', 'how to prepare', 'what to ask on a date',
]
/**
 * Phone numbers inside a right-to-left sentence. The model sometimes writes the hyphens as "non-breaking" or
 * typographic hyphens, which the browser treats as neutral, so the three parts of the number show in reverse
 * order ("0008-379-053"). This rewrites every phone number with ordinary hyphens and keeps it in one
 * left-to-right block.
 */
export function fixPhoneNumbers(text: string): string {
  const LRI = '\u2066'
  const PDI = '\u2069'
  const marks = new RegExp('[' + LRI + PDI + ']', 'g')
  const phone = /0\d{1,2}[ \-\u2010-\u2015\u2212]?\d{3}[ \-\u2010-\u2015\u2212]?\d{4}/g
  const ours = PHONE_NUMBER.replace(/\D/g, '')
  return text.replace(marks, '').replace(phone, (m) => {
    const digits = m.replace(/\D/g, '')
    const shown = digits === ours ? PHONE_NUMBER : m.replace(/[ \u2010-\u2015\u2212]/g, '-')
    return LRI + shown + PDI
  })
}

/** True when the person is asking for tips or general advice. */
export function isAdviceQuestion(text: string): boolean {
  // 'טיפול' (treatment) contains 'טיפ' but is not a request for tips.
  const t = text.toLowerCase().replace(/טיפול/g, '')
  return ADVICE_WORDS.some((w) => t.includes(w))
}


/** Facts the bot may state. Taken from the site's own pages; nothing else is promised. */
export const BOT_FACTS_HE = `בונים עולמות הוא ארגון שידוכים לקהילה החרדית בישראל.
תהליך: 1) הרשמה ויצירת פרופיל באמצעות שאלון מפורט. 2) שדכן או שדכנית סוקרים את הפרופיל ובודקים אילו מועמדים עשויים להתאים. 3) הצעת שידוך מוצגת לשני הצדדים בכבוד, וכל הכרעה היא בידי המועמד או המועמדת. 4) ליווי לפי החבילה שנבחרה. ${SUPPORT_SCOPE_HE} השירות מתחייב לתהליך ולליווי, לא למספר הצעות ולא לסגירת שידוך.
פרטיות: ${OTHER_SIDE_SEES_HE} ${CONTACT_DETAILS_HE}
הרשמה: יש טופס נפרד למיועדים ולמיועדות, וגם הרשמה לשדכנים ולשדכניות.
מחיר: ${FREE_START_HE} ליווי אישי הוא חבילות בתשלום שבוחרים בהרשמה. ${PAYMENT_NOT_CONNECTED_HE}
חבילות הליווי (כל חבילה כוללת את הקודמת). אלה שמות החבילות בדיוק, ואסור להמציא שם אחר:
${PACKAGES.map((p) => { const l = packagePriceLines(p, true); return `- ${p.nameHe}: ${l.main}${l.sub ? ` (${l.sub})` : ''}. מה שנוסף: ${p.shortHe.join(', ')}.` }).join('\n')}
מקומות לדייט: בדף "מקומות לדייט" אפשר לחפש מקומות לפגישה ראשונה (לוביות מלון, פארקים, מקומות שקטים) לפי עיר וסוג. הרשימה היא לדוגמה והמקומות לא נבדקו אחד-אחד, ולכן צריך לוודא כתובת, שעות פתיחה וכשרות מול המקום. אין לנקוב בשמות מקומות שלא מופיעים כאן.
מאורסים: בדף המאורסים אפשר לשלוח הודעת אירוסין. היא מתפרסמת באתר רק בהסכמת בני הזוג, אחרי בדיקה ואישור של מנהל האתר.
תרומות: ${DONATION_PURPOSE_HE}
יצירת קשר: טלפון ווואטסאפ ${PHONE_NUMBER}, וגם טופס ומייל בעמוד "צור קשר".
טיפים ועצות כלליות (לדייטים ולהיכרות): אינם חלק מהעוזר הזה. את זה שואלים בעוזר החכם באזור האישי.`

export const BOT_FACTS_EN = `Bonim Olamot is a matchmaking organization serving the Haredi community in Israel.
Process: 1) Register and create a profile via a detailed questionnaire. 2) A matchmaker reviews the profile and checks which candidates may be a fit. 3) A proposal is presented to both sides with respect, and every decision belongs to the candidate. 4) Support according to the chosen package. ${SUPPORT_SCOPE_EN} The service commits to a process and support, not to a number of proposals or to closing a match.
Privacy: ${OTHER_SIDE_SEES_EN} ${CONTACT_DETAILS_EN}
Registration: separate forms for men and for women, plus matchmaker registration.
Price: ${FREE_START_EN} Personal guidance is paid packages chosen at registration. ${PAYMENT_NOT_CONNECTED_EN}
Guidance packages (each includes the one before). These are the exact package names; never invent another name:
${PACKAGES.map((p) => { const l = packagePriceLines(p, false); return `- ${p.nameEn}: ${l.main}${l.sub ? ` (${l.sub})` : ''}. What it adds: ${p.shortEn.join(', ')}.` }).join('\n')}
Date places: the "Date places" page lets you search places for a first meeting (hotel lobbies, parks, quiet places) by city and type. The list is a sample and the places were not checked one by one, so address, opening hours and kashrut must be confirmed with the place. Never name places that are not listed here.
Engagements: the engagements page lets you send an engagement announcement. It is published on the site only with the couple's consent, after a check and approval by the site administrator.
Donations: ${DONATION_PURPOSE_EN}
Contact: phone and WhatsApp ${PHONE_NUMBER}, plus a form and email on the "Contact" page.
General tips and advice (for dates and getting to know someone): not part of this assistant. They can ask the smart assistant in the personal area.`

const has = (t: string, words: string[]) => words.some((w) => t.includes(w))

/**
 * Rule-based answers. Used when no AI key is configured, and as the safety net
 * if the AI call fails. Always returns something useful.
 */
export function ruleReply(text: string, he: boolean): BotReply {
  const t = text.toLowerCase().trim()

  if (isAdviceQuestion(t)) {
    return { action: 'personal', reply: he ? ADVICE_REDIRECT_HE : ADVICE_REDIRECT_EN }
  }

  if (has(t, ['מקום לדייט', 'מקומות לדייט', 'מקומות לפגישה', 'מקום לפגישה', 'איפה אפשר להיפגש', 'איפה להיפגש', 'לובי', 'בית קפה', 'מסעד', 'פארק', 'date place', 'places for a date', 'where to meet', 'where to go on a date'])) {
    return {
      action: 'date_spots',
      reply: he
        ? 'בדף מקומות לדייט אפשר לחפש מקומות לפגישה ראשונה לפי עיר וסוג. הרשימה לדוגמה, ומומלץ לוודא כתובת, שעות פתיחה וכשרות מול המקום.'
        : 'On the Date places page you can search places for a first meeting by city and type. The list is a sample, so please confirm the address, opening hours and kashrut with the place.',
    }
  }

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

  if (has(t, ['צור קשר', 'טלפון', 'וואטסאפ', 'מייל', 'לדבר', 'נציג', 'מה המספר', 'המספר של', 'מספר טלפון', 'contact', 'phone', 'whatsapp', 'email', 'talk to', 'human', 'your number'])) {
    return {
      action: 'contact',
      reply: he
        ? `בשמחה. אפשר להתקשר או לכתוב בוואטסאפ למספר ${PHONE_NUMBER}, או ליצור קשר דרך עמוד צור קשר.`
        : `Of course. You can call or message us on WhatsApp at ${PHONE_NUMBER}, or use the Contact page.`,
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
