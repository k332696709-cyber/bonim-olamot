import { pageTitle } from '@/lib/seo'
import Link from 'next/link'
import { FREE_START_EN, FREE_START_HE, SUPPORT_SCOPE_EN, SUPPORT_SCOPE_HE } from '@/constants/packages'

export const generateMetadata = pageTitle("אודות", "About", "מי אנחנו, הערכים והדרך שבה אנחנו עובדים.", "Who we are, our values and how we work.")

export default function AboutPage({ params: { locale } }: { params: { locale: string } }) {
  const isHe = locale === 'he'

  const values = [
    {
      icon: '',
      title:    isHe ? 'יראת שמיים'          : 'Heavenly Fear',
      subtitle: isHe ? 'שידוך מתוך תורה' : 'Torah-guided matching',
      desc: isHe
        ? 'כל שידוך מתנהל מתוך מודעות עמוקה לחשיבות המעשה. אנו רואים בכל זוג עולם ומלואו, ופועלים מתוך יראת שמיים אמיתית.'
        : 'Every match is guided by a deep awareness of its sacred significance. We see each couple as an entire world, and act with genuine reverence.',
    },
    {
      icon: '',
      title:    isHe ? 'כבוד האדם'     : 'Human Dignity',
      subtitle: isHe ? 'כל אדם חשוב' : 'Every person matters',
      desc: isHe
        ? 'כל מועמד ומועמדת הם בראש ובראשונה בני אדם עם כבוד, תקוות וחלומות. אנו שואפים ליחס מכבד ואנושי בכל שלב.'
        : 'Every candidate is first and foremost a person with dignity, hopes, and dreams. We aim for respectful and humane treatment at every stage.',
    },
    {
      icon: '',
      title:    isHe ? 'דיסקרטיות ופרטיות' : 'Discretion & Privacy',
      subtitle: isHe ? 'הפרטיות שלכם חשובה לנו' : 'Your privacy matters to us',
      desc: isHe
        ? 'אנו שומרים על פרטי המועמדים ומעבירים מידע אישי רק במסגרת התהליך, כפי שמפורט במדיניות הפרטיות: פרטי קשר נמסרים רק אחרי עניין הדדי.'
        : 'We look after candidates’ details and share personal information only within the process, as set out in the privacy policy: contact details are passed on only after mutual interest.',
    },
  ]

  const steps = [
    {
      n: '01',
      title: isHe ? 'הרשמה ויצירת פרופיל'    : 'Register & Create Profile',
      desc:  isHe ? 'המועמד או המועמדת ממלאים שאלון מפורט הכולל ערכים, אופי ואורח חיים.'
                  : 'Candidates complete a detailed questionnaire covering values, character, and lifestyle.',
    },
    {
      n: '02',
      title: isHe ? 'סקירה אישית על ידי שדכן או שדכנית' : 'Personal Review by a Matchmaker',
      desc:  isHe ? 'שדכן או שדכנית עוברים על הפרופיל ובודקים אילו מועמדים עשויים להתאים.'
                  : 'A matchmaker reviews the profile and checks which candidates may be a fit.',
    },
    {
      n: '03',
      title: isHe ? 'הצעת שידוך'       : 'Match Proposal',
      desc:  isHe ? 'הצעה מוצגת לשני הצדדים בכבוד, בלי פרטי קשר. כל הכרעה — בידי המועמד או המועמדת.'
                  : 'The proposal is presented to both parties with respect, without contact details. Every decision belongs to the candidate.',
    },
    {
      n: '04',
      title: isHe ? 'ליווי לפי החבילה'  : 'Support by Package',
      desc:  isHe ? `אנו לצד המועמדים בשלבי התהליך, לפי החבילה שנבחרה. ${SUPPORT_SCOPE_HE}`
                  : `We are at candidates’ side through the stages of the process, according to the chosen package. ${SUPPORT_SCOPE_EN}`,
    },
  ]

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-sand" dir={isHe ? 'rtl' : 'ltr'}>

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <div className="hero-dark text-white text-center px-4 py-16 sm:py-24">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold mb-4 leading-tight">
          {isHe ? 'אודות בונים עולמות' : 'About Bonim Olamot'}
        </h1>
        <p className="text-white font-medium text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          {isHe
            ? 'ארגון שידוכים ערכי ואנושי, שפועל לבניית בתים יהודיים על אדני אמת, כבוד ויראת שמיים.'
            : 'A values-driven, human matchmaking organization, working to build Jewish homes on foundations of truth, dignity, and reverence.'}
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-14 flex flex-col gap-16">

        {/* ── Mission ───────────────────────────────────────────── */}
        <section>
          <h2 className="text-2xl font-serif font-bold text-forest-800 mb-5">
            {isHe ? 'מי אנחנו' : 'Who We Are'}
          </h2>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 leading-relaxed text-gray-700 text-[15px] flex flex-col gap-4">
            <p>
              {isHe
                ? 'בונים עולמות הוא ארגון שידוכים מקצועי המשרת את הקהילה החרדית בישראל. הארגון הוקם מתוך הכרה עמוקה ששידוך הוא מהמעשים הנעלים ביותר שאדם יכול לעשות — בניית עולם חדש.'
                : 'Bonim Olamot is a professional matchmaking organization serving the Haredi community in Israel. The organization was founded from a deep recognition that matchmaking is among the most elevated acts a person can perform — building a new world.'}
            </p>
            <p>
              {isHe
                ? 'הצוות שלנו מורכב משדכנים ושדכניות, המחויבים לאמנת הארגון ולעקרונות מקצועיים ואתיים ברורים. אנו מאמינים שכל אדם ראוי לתהליך שידוך מכבד, שקוף ואישי.'
                : 'Our team consists of matchmakers, committed to the organization\'s charter and clear professional and ethical principles. We believe every person deserves a respectful, transparent, and personal matchmaking process.'}
            </p>
            <p>
              {isHe
                ? 'כל שידוך הוא עולם ומלואו, ואנו שואפים להיות שותפים לבנייתו.'
                : 'Each match is an entire world, and we aim to be partners in building it.'}
            </p>
          </div>
        </section>

        {/* ── Values ────────────────────────────────────────────── */}
        <section>
          <h2 className="text-2xl font-serif font-bold text-forest-800 mb-5">
            {isHe ? 'הערכים שלנו' : 'Our Values'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {values.map((v) => (
              <div key={v.title}
                className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col gap-3">
                <div>
                  <h3 className="text-base font-bold text-forest-700">{v.title}</h3>
                  <p className="text-xs text-forest-400 font-medium mt-0.5">{v.subtitle}</p>
                </div>
                <p className="text-sm text-gray-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── How it works ──────────────────────────────────────── */}
        <section>
          <h2 className="text-2xl font-serif font-bold text-forest-800 mb-5">
            {isHe ? 'איך זה עובד' : 'How It Works'}
          </h2>
          <div className="flex flex-col gap-4">
            {steps.map((s) => (
              <div key={s.n}
                className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 flex gap-5 items-start">
                <span className="shrink-0 w-10 h-10 rounded-xl bg-forest-700 text-white flex items-center
                  justify-center text-xs font-bold font-mono">
                  {s.n}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-forest-700 mb-1">{s.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────────── */}
        <section className="bg-forest-800 text-white rounded-3xl p-8 sm:p-12 text-center flex flex-col gap-4">
          <h2 className="text-xl sm:text-2xl font-serif font-bold">
            {isHe ? 'מוכנים להתחיל?' : 'Ready to Begin?'}
          </h2>
          <p className="text-forest-200 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            {isHe
              ? FREE_START_HE
              : FREE_START_EN}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-2">
            <Link href={`/${locale}/register/female`}
              className="px-7 py-3.5 bg-white text-forest-800 rounded-lg font-semibold text-sm
                hover:bg-forest-50 transition-colors">
              {isHe ? 'הרשמה למיועדת' : 'Register – Female'}
            </Link>
            <Link href={`/${locale}/register/male`}
              className="px-7 py-3.5 bg-ember-400 text-forest-900 rounded-lg font-semibold text-sm
                hover:bg-ember-300 transition-colors">
              {isHe ? 'הרשמה למיועד' : 'Register – Male'}
            </Link>
          </div>
        </section>

      </div>

      {/* Back link */}
      <div className="text-center pb-12">
        <Link href={`/${locale}`}
          className="text-sm text-gray-400 hover:text-forest-500 transition-colors">
          {isHe ? '← חזרה לדף הבית' : '← Back to home'}
        </Link>
      </div>
    </div>
  )
}
