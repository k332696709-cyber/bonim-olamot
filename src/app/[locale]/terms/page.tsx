import Link from 'next/link'
import { CLOSING_EN, CLOSING_HE, FEE_RULES_EN, FEE_RULES_HE, FREEZE_EN, FREEZE_HE } from '@/constants/policies'
import {
  EXTRA_MENTOR_MEETING_PRICE, PACKAGES, PACKAGE_PERIOD_MONTHS, PAYMENT_NOT_CONNECTED_EN, PAYMENT_NOT_CONNECTED_HE,
  PAYMENT_PURPOSE_EN, PAYMENT_PURPOSE_HE, SERVICE_LIMITS_EN, SERVICE_LIMITS_HE, SERVICE_PROMISE_EN, SERVICE_PROMISE_HE, packagePriceLines,
} from '@/constants/packages'

export default function TermsPage({ params: { locale } }: { params: { locale: string } }) {
  const isHe = locale === 'he'

  const generalTerms = isHe
    ? [
        'ההרשמה מיועדת למי שמלאו לו 18 שנים ומעלה.',
        'המועמד או המועמדת מתחייבים שכל המידע שמסרו בטופס ההרשמה הוא אמיתי, מדויק ומלא.',
        'הכניסה לאזור האישי היא אישית. המועמד או המועמדת אחראים לשמירת הסיסמה ולא להעבירה לאחר.',
        'התמונות שמועלות הן של המועמד או המועמדת עצמם. כל תמונה נבדקת על ידי מנהל המערכת לפני שהיא מוצגת לאחרים, והארגון רשאי לדחות תמונה שאינה מתאימה.',
        'בהצעות באתר מוצגים פרטים בסיסיים בלבד, ללא טלפון, מייל ותאריך לידה. סימון "מעוניין" או "מעוניינת" נשמר במערכת ואינו גלוי לצד השני. רק כששני הצדדים מסמנים עניין, שדכן או שדכנית יוצרים קשר ופרטי הקשר נמסרים בליווי.',
        'אסור לפרסם, לצלם או להעביר הלאה פרטים או תמונות של מועמדים אחרים שהוצגו באתר.',
        'חל איסור מוחלט להעביר פרטים של מועמדים אחרים לגורמים שלישיים ללא אישור הארגון.',
        'המועמד או המועמדת מתחייבים לנהוג בכבוד ובאדיבות כלפי כל הנוגעים בתהליך השידוך.',
        'שינויים בפרטים האישיים (מגורים, מצב אישי, תעסוקה) יעודכנו בהקדם האפשרי.',
        'הארגון שומר לעצמו את הזכות להסיר פרופיל שנמצא בו מידע כוזב או שימוש לרעה במערכת.',
        'השתתפות בתהליך השידוך מותנית בקבלת תנאים אלו במלואם.',
      ]
    : [
        'Registration is for people aged 18 and over.',
        'The candidate commits that all information provided in the registration form is truthful, accurate, and complete.',
        'Access to the personal area is personal. The candidate is responsible for keeping the password safe and not sharing it.',
        'Uploaded photos must be of the candidate. Every photo is reviewed by the administrator before it is shown to others, and the organization may reject a photo that is not suitable.',
        'Proposals on the site show basic details only, without surname or phone. Marking "Interested" is saved in the system and is not visible to the other side. Only when both sides mark interest does a matchmaker get in touch and contact details are passed on with guidance.',
        'Details or photos of other candidates shown on the site must not be published, photographed or passed on.',
        'It is strictly forbidden to pass other candidates\' details to third parties without the organization\'s approval.',
        'The candidate commits to acting with respect and courtesy toward all parties involved in the matchmaking process.',
        'Changes in personal details (residence, marital status, occupation) must be updated as soon as possible.',
        'The organization reserves the right to remove any profile found to contain false information or system misuse.',
        'Participation in the matchmaking process is conditional on full acceptance of these terms.',
      ]

  const privacyPoints = isHe
    ? [
        'פרטים אישיים נשמרים במערכת עם הרשאות לפי תפקיד ואינם נחשפים לציבור.',
        'לצד השני מוצגים רק פרטים בסיסיים במסגרת הצעה (בלי טלפון, מייל ותאריך לידה). פרטי קשר נמסרים רק לאחר עניין הדדי ובליווי שדכן או שדכנית.',
        'הארגון לא ימכור, ישכיר או ישתף מידע אישי לצרכי פרסום. ספקי תשתית (אחסון ושירותי בינה מלאכותית) מעבדים מידע בשם הארגון, כמפורט במדיניות הפרטיות.',
        'מועמד או מועמדת רשאים לבקש לעיין במידע, לתקן אותו או למחוק אותו בכל עת.',
      ]
    : [
        'Personal details are stored in a system with role-based access and are not exposed to the public.',
        'The other side sees only basic details in a proposal (no surname, no phone). Contact details are passed on only after mutual interest, with a matchmaker\'s involvement.',
        'The organization will not sell, rent, or share personal information for advertising. Infrastructure providers (hosting and AI services) process data on its behalf, as set out in the privacy policy.',
        'Candidates may ask to see, correct or delete their data at any time.',
      ]

  const feeTerms = isHe
    ? [
        'ההרשמה לאתר ללא עלות. חבילות בתשלום ותנאיהן מפורטים בסעיף 3.',
        'דמי השידוך משולמים רק אחרי הווארט או האירוסין, ולא בשלבים קודמים. הם אינם כלולים בחבילה בתשלום.',
        ...FEE_RULES_HE,
      ]
    : [
        'Registering on the site is free. Paid packages and their terms are in section 3.',
        'The matchmaking fee is paid only after the vort or the engagement, and not at earlier stages. It is not included in a paid package.',
        ...FEE_RULES_EN,
      ]

  // Package terms. Prices and wording come from the single source in constants/packages.ts.
  // TODO (owner decision needed, not published until decided): cancellation and refunds, a meeting not cancelled
  // 24 hours ahead, long non-response, and renewal after six months. See PENDING_POLICIES in constants/policies.ts:
  // when decided, add the final wording to the list below.
  const packageTerms = isHe
    ? [
        `חבילות בתשלום הן לתקופה של ${PACKAGE_PERIOD_MONTHS} חודשים.`,
        ...PACKAGES.map((p) => {
          const pr = packagePriceLines(p, true)
          return `${p.nameHe}: ${pr.main}, ${pr.sub ?? ''}`.trim()
        }),
        `פגישת מנטור נוספת מעבר למה שהחבילה כוללת: ${EXTRA_MENTOR_MEETING_PRICE} ₪.`,
        ...SERVICE_LIMITS_HE.slice(0, 3),
        SERVICE_PROMISE_HE,
        FREEZE_HE,
        CLOSING_HE,
        PAYMENT_PURPOSE_HE + ' ' + PAYMENT_NOT_CONNECTED_HE,
      ]
    : [
        `Paid packages cover a period of ${PACKAGE_PERIOD_MONTHS} months.`,
        ...PACKAGES.map((p) => {
          const pr = packagePriceLines(p, false)
          return `${p.nameEn}: ${pr.main}, ${pr.sub ?? ''}`.trim()
        }),
        `An extra mentor meeting beyond what the package includes: ${EXTRA_MENTOR_MEETING_PRICE} ₪.`,
        ...SERVICE_LIMITS_EN.slice(0, 3),
        SERVICE_PROMISE_EN,
        FREEZE_EN,
        CLOSING_EN,
        PAYMENT_PURPOSE_EN + ' ' + PAYMENT_NOT_CONNECTED_EN,
      ]

  const charterPoints = isHe
    ? [
        {
          icon: '',
          title: 'נציגות ומחויבות',
          body: 'השדכן או השדכנית הם נציגים רשמיים של הארגון ומחויבים לפעול על פי ערכיו, נהליו ואמנת האתיקה שלו בכל עת.',
        },
        {
          icon: '',
          title: 'פרטיות וסודיות',
          body: 'שמירה על סודיות מוחלטת. פרטי מועמדים לא יועברו לאף גורם מחוץ למערכת. דיווח ייעשה אך ורק להנהלת הארגון.',
        },
        {
          icon: '',
          title: 'מקצועיות ואמינות',
          body: 'השדכן או השדכנית מחויבים להציג מידע מדויק ומאומת בלבד. אין ללחוץ על מועמדים ואין להוסיף פרטים שאינם ידועים בוודאות.',
        },
        {
          icon: '',
          title: 'ליווי מלא עד לסיום',
          body: 'השדכן או השדכנית מתחייבים ללוות את המועמדים לאורך כל שלבי התהליך — מהצגת ההצעה ועד לסיומו, בין אם בהצלחה ובין אם לאו.',
        },
        {
          icon: '',
          title: 'שכר טרחה',
          body: 'דמי השידוך משולמים ואך ורק לאחר סגירת האירוסין. השדכן או השדכנית מעדכנים את המיועד ואת המיועדת בסכום לפני שהשידוך נפתח. אין לדרוש תשלום כלשהו בשלבים קודמים לכך.',
        },
        {
          icon: '',
          title: 'יושרה ושוויון',
          body: 'כל מועמד ומועמדת יטופלו בשוויון ובכבוד, ללא אפליה על בסיס מוצא, מצב כלכלי או כל שיקול זר אחר.',
        },
      ]
    : [
        {
          icon: '',
          title: 'Representation & Commitment',
          body: 'Matchmakers are official representatives of the organization and are committed to acting in accordance with its values, procedures, and code of ethics at all times.',
        },
        {
          icon: '',
          title: 'Privacy & Confidentiality',
          body: 'Absolute confidentiality is maintained. Candidate details will not be passed to any party outside the system. Reporting is done exclusively to organizational management.',
        },
        {
          icon: '',
          title: 'Professionalism & Integrity',
          body: 'Matchmakers are committed to presenting only accurate, verified information. No pressure may be applied to candidates, and no unconfirmed details may be added.',
        },
        {
          icon: '',
          title: 'Full Support Until Conclusion',
          body: 'Matchmakers commit to accompanying candidates through every stage of the process — from presenting the proposal until its conclusion, whether successful or not.',
        },
        {
          icon: '',
          title: 'Matchmaking Fees',
          body: 'Matchmaking fees are paid only after the engagement (Eirusin) is finalized. The matchmaker informs both candidates of the amount before the match begins. No payment of any kind may be requested at prior stages.',
        },
        {
          icon: '',
          title: 'Integrity & Equality',
          body: 'Every candidate is treated with equality and dignity, without discrimination based on origin, financial status, or any other irrelevant consideration.',
        },
      ]

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <h2 className="text-xl sm:text-2xl font-serif font-bold text-navy-800 mb-6 pb-3
      border-b-2 border-navy-100">
      {children}
    </h2>
  )

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-sand" dir={isHe ? 'rtl' : 'ltr'}>

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <div className="hero-dark text-white text-center px-4 py-16 sm:py-24">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold mb-4 leading-tight">
          {isHe ? 'תקנון ותנאי שימוש' : 'Terms of Service & Code of Ethics'}
        </h1>
        <p className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          {isHe
            ? 'מסמך זה מפרט את כללי הפעילות של הארגון, זכויות המועמדים ואמנת האתיקה של השדכנים.'
            : 'This document outlines the organization\'s operating rules, candidates\' rights, and the matchmakers\' code of ethics.'}
        </p>
        <p className="text-gray-500 text-xs mt-4">
          {isHe ? 'עדכון אחרון: דצמבר 2026' : 'Last updated: December 2026'}
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-14 flex flex-col gap-14">

        {/* ── Section 1: General Terms ──────────────────────────── */}
        <section>
          <SectionTitle>
            {isHe ? '1. תנאים כלליים למועמדים' : '1. General Terms for Candidates'}
          </SectionTitle>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8">
            <ul className="flex flex-col gap-4">
              {generalTerms.map((t, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-navy-50 text-navy-700
                    flex items-center justify-center text-xs font-bold mt-0.5">
                    {i + 1}
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Section 2: Privacy ────────────────────────────────── */}
        <section>
          <SectionTitle>
            {isHe ? '2. מדיניות פרטיות' : '2. Privacy Policy'}
          </SectionTitle>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8">
            <ul className="flex flex-col gap-4">
              {privacyPoints.map((t, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                  <span className="text-navy-500 font-bold shrink-0 mt-0.5">✓</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <Link href={`/${locale}/privacy`} className="inline-block mt-5 text-sm underline text-navy-700">
              {isHe ? 'למדיניות הפרטיות המלאה' : 'Read the full privacy policy'}
            </Link>
          </div>
        </section>

        {/* ── Section 3: Packages ───────────────────────────────── */}
        <section>
          <SectionTitle>
            {isHe ? '3. החבילות והתשלום עליהן' : '3. Packages and Payment'}
          </SectionTitle>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8">
            <ul className="flex flex-col gap-4">
              {packageTerms.map((t, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                  <span className="text-navy-500 font-bold shrink-0 mt-0.5">✓</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Section 4: Matchmaking fee ────────────────────────── */}
        <section>
          <SectionTitle>
            {isHe ? '4. דמי שידוך' : '4. Matchmaking Fee'}
          </SectionTitle>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8">
            <ul className="flex flex-col gap-4">
              {feeTerms.map((t, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                  <span className="text-navy-500 font-bold shrink-0 mt-0.5">✓</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Section 5: Matchmaker Charter ─────────────────────── */}
        <section>
          <SectionTitle>
            {isHe ? '5. אמנת השדכניות' : '5. Matchmaker Code of Ethics'}
          </SectionTitle>

          {/* Intro callout */}
          <div className="bg-navy-50 border border-navy-200 rounded-2xl p-5 mb-6 flex gap-4 items-start">
            <p className="text-sm text-navy-700 leading-relaxed">
              {isHe
                ? 'אמנה זו חלה על כל שדכן ושדכנית הפועלים בשם ארגון בונים עולמות. היא מפורסמת לידיעת הציבור כהתחייבות גלויה לסטנדרטים המקצועיים והמוסריים שלנו.'
                : 'This charter applies to every matchmaker acting on behalf of Bonim Olamot. It is published for public awareness as a transparent commitment to our professional and ethical standards.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {charterPoints.map((p) => (
              <div key={p.title}
                className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <h3 className="text-sm font-bold text-navy-700">{p.title}</h3>
                </div>
                <p className="text-sm text-gray-500 leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Section 6: Disclaimer ─────────────────────────────── */}
        <section>
          <SectionTitle>
            {isHe ? '6. הגבלת אחריות' : '6. Limitation of Liability'}
          </SectionTitle>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8
            text-sm text-gray-500 leading-relaxed flex flex-col gap-3">
            <p>
              {isHe
                ? 'הארגון אינו אחראי לתוצאות תהליך השידוך ואינו מבטיח התאמה מוצלחת. הארגון פועל כמתווך בלבד ואין ביכולתו לחייב אף צד לקבל הצעה.'
                : 'The organization is not responsible for the outcomes of the matchmaking process and does not guarantee a successful match. The organization acts as an intermediary only and cannot compel any party to accept a proposal.'}
            </p>
            <p>
              {isHe
                ? 'הארגון רשאי לעדכן תקנון זה בכל עת. שינויים מהותיים יפורסמו באתר. המשך שימוש בשירותי הארגון לאחר פרסום שינויים מהווה הסכמה לתנאים המעודכנים.'
                : 'The organization may update these terms at any time. Material changes will be published on the website. Continued use of the organization\'s services after the publication of changes constitutes acceptance of the updated terms.'}
            </p>
          </div>
        </section>

        {/* ── Contact ───────────────────────────────────────────── */}
        <div className="bg-navy-700 text-white rounded-2xl p-6 sm:p-8 text-center flex flex-col gap-3">
          <h2 className="font-serif font-bold text-lg">
            {isHe ? 'שאלות?' : 'Questions?'}
          </h2>
          <p className="text-navy-200 text-sm leading-relaxed">
            {isHe
              ? 'לכל שאלה בנוגע לתקנון, לפרטיות או לאמנת השדכניות, ניתן ליצור קשר עם הארגון.'
              : 'For any questions regarding these terms, privacy, or the matchmakers\' charter, please contact the organization.'}
          </p>
          <Link href={`/${locale}/contact`}
            className="mt-1 inline-block px-6 py-2.5 bg-white text-navy-800 rounded-full
              text-sm font-semibold hover:bg-navy-50 transition-colors self-center">
            {isHe ? 'צור קשר' : 'Contact Us'}
          </Link>
        </div>

      </div>

      {/* Back link */}
      <div className="text-center pb-12">
        <Link href={`/${locale}`}
          className="text-sm text-gray-400 hover:text-navy-500 transition-colors">
          {isHe ? '← חזרה לדף הבית' : '← Back to home'}
        </Link>
      </div>
    </div>
  )
}
