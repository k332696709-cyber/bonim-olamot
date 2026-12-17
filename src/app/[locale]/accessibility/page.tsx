import { AccessibilityControls } from '@/components/layout/AccessibilityPanel'

export const metadata = { title: 'הצהרת נגישות – בונים עולמות' }

// Contact details match the privacy policy. Fill COORDINATOR_NAME once an accessibility
// coordinator is appointed (the line is hidden while it is empty).
const PHONE = '053-379-0008'
const EMAIL = 'b.w008833@gmail.com'
const COORDINATOR_NAME = ''
const LAST_UPDATE_HE = 'דצמבר 2026'
const LAST_UPDATE_EN = 'December 2026'

interface Section { title: string; body: string[] }

const HE: Section[] = [
  {
    title: 'המחויבות שלנו',
    body: [
      'ארגון בונים עולמות רואה חשיבות בכך שהאתר יהיה שימושי לכלל הציבור, ובכלל זה לאנשים עם מוגבלות, ופועל להנגשתו בהתאם לחוק שוויון זכויות לאנשים עם מוגבלות, התשנ"ח-1998, ולתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), התשע"ג-2013.',
      'ההנגשה נעשית במגמה לעמוד בתקן הישראלי ת"י 5568 (המבוסס על הנחיות WCAG 2.0) ברמה AA. האתר נמצא בתהליך הנגשה, ולא כל חלקיו נבדקו ואושרו כעומדים בתקן במלואו.',
    ],
  },
  {
    title: 'התאמות שבוצעו באתר',
    body: [
      'בעמוד זה, בחלק "התאמות נגישות לשימוש מיידי", אפשר להגדיל טקסט, לעבור לניגודיות כהה או בהירה, להציג גווני אפור, להדגיש קישורים, לעבור לגופן קריא, להגדיל ריווח שורות ואותיות, לעצור אנימציות ולהגדיל את סמן העכבר. ההעדפות חלות על כל עמודי האתר, נשמרות בדפדפן ונטענות בביקור הבא.',
      'קישור "דלג לתוכן הראשי" בתחילת כל עמוד, לניווט מהיר במקלדת.',
      'סימון ברור של האלמנט הפעיל בעת ניווט במקלדת.',
      'האתר בנוי בכיווניות מימין לשמאל בעברית, עם שפת עמוד מוגדרת.',
      'האתר מותאם לתצוגה במחשב, בטאבלט ובטלפון נייד.',
    ],
  },
  {
    title: 'מגבלות ידועות',
    body: [
      'ייתכן שחלק מהעמודים, ובהם אזורים הדורשים התחברות (האזור האישי, אזור השדכנים, ממשק הניהול), וחלק מהטפסים המורכבים, עדיין אינם נגישים במלואם.',
      'חלק מהתמונות באתר עשויות להיות ללא טקסט חלופי מלא, ובעיקר תמונות שמעלים משתמשים.',
      'ניגודיות הצבעים בחלק מהאלמנטים עשויה שלא לעמוד בדרישות הרמה AA. אפשר להשתמש לשם כך באפשרויות הניגודיות בעמוד זה.',
      'אנחנו ממשיכים לבדוק ולשפר, ונעדכן הצהרה זו בהתאם.',
    ],
  },
  {
    title: 'סביבות שנבדקו',
    body: [
      'האתר נבדק בדפדפן עדכני בתצוגת מחשב וטלפון נייד. טרם בוצעה בדיקה מקיפה עם כל קוראי המסך והטכנולוגיות המסייעות, ואם נתקלתם בקושי נשמח לשמוע.',
    ],
  },
  {
    title: 'פנייה בנושא נגישות',
    body: [
      'נתקלתם בבעיית נגישות, או שחסרה לכם התאמה? נשמח לעזור ולטפל בכך בהקדם.',
      ...(COORDINATOR_NAME ? [`רכז/ת הנגישות: ${COORDINATOR_NAME}`] : []),
      `טלפון: ${PHONE}`,
      `מייל: ${EMAIL}`,
      'כדאי לציין בפנייה את כתובת העמוד, תיאור הבעיה, ואת הדפדפן והמכשיר שבהם השתמשתם.',
      'ניתן גם לפנות אלינו בטופס "צור קשר" באתר, ואם נדרש, אפשר לקבל שירות או מידע בדרך חלופית, כגון בשיחת טלפון.',
    ],
  },
]

const EN: Section[] = [
  {
    title: 'Our commitment',
    body: [
      'Bonim Olamot wants the site to be usable by everyone, including people with disabilities, and works on making it accessible in accordance with Israel’s Equal Rights for Persons with Disabilities Law, 5758-1998, and its Service Accessibility Adjustments Regulations, 5773-2013.',
      'Our aim is to meet Israeli Standard SI 5568 (based on WCAG 2.0) at level AA. The site is still being made accessible, and not every part has been tested and confirmed as fully compliant.',
    ],
  },
  {
    title: 'Adjustments made',
    body: [
      'On this page, under "Accessibility options you can use now", you can enlarge text, switch to dark or light contrast, use grayscale, highlight links, use a readable font, increase line and letter spacing, stop animations and enlarge the mouse cursor. Your choices apply to all pages of the site and are saved in your browser.',
      'A "Skip to main content" link at the start of every page, for quick keyboard navigation.',
      'A clear indication of the focused element when navigating with a keyboard.',
      'Right-to-left layout in Hebrew, with a defined page language.',
      'The site adapts to desktop, tablet and mobile screens.',
    ],
  },
  {
    title: 'Known limitations',
    body: [
      'Some pages, including areas that require sign-in (the personal area, the matchmaker area, the admin interface) and some complex forms, may not yet be fully accessible.',
      'Some images, especially images uploaded by users, may lack full alternative text.',
      'Colour contrast in some elements may not meet level AA. You can use the contrast options on this page.',
      'We keep testing and improving, and will update this statement accordingly.',
    ],
  },
  {
    title: 'Environments tested',
    body: [
      'The site was checked in a current browser at desktop and mobile sizes. A comprehensive test with every screen reader and assistive technology has not yet been done. If you run into difficulty, please tell us.',
    ],
  },
  {
    title: 'Accessibility feedback',
    body: [
      'Found an accessibility problem, or missing an adjustment? We will be glad to help and to fix it promptly.',
      ...(COORDINATOR_NAME ? [`Accessibility coordinator: ${COORDINATOR_NAME}`] : []),
      `Phone: ${PHONE}`,
      `Email: ${EMAIL}`,
      'Please include the page address, a description of the problem, and the browser and device you used.',
      'You can also use the "Contact" form on the site. If needed, we can provide a service or information in an alternative way, such as by phone.',
    ],
  },
]

export default function AccessibilityPage({ params: { locale } }: { params: { locale: string } }) {
  const isHe = locale === 'he'
  const sections = isHe ? HE : EN

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f1f1f1]" dir={isHe ? 'rtl' : 'ltr'}>
      <div className="hero-dark text-white text-center px-4 py-16 sm:py-24">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4 leading-tight">{isHe ? 'הצהרת נגישות' : 'Accessibility Statement'}</h1>
        <p className="text-gray-500 text-xs mt-4">
          {isHe ? `עדכון אחרון: ${LAST_UPDATE_HE}` : `Last updated: ${LAST_UPDATE_EN}`}
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-14 flex flex-col gap-10">
        <section aria-labelledby="a11y-options">
          <h2 id="a11y-options" className="text-xl sm:text-2xl font-bold text-navy-800 mb-6 pb-3 border-b-2 border-navy-100">
            {isHe ? 'התאמות נגישות לשימוש מיידי' : 'Accessibility options you can use now'}
          </h2>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
            <AccessibilityControls locale={locale} />
          </div>
        </section>

        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-xl sm:text-2xl font-bold text-navy-800 mb-6 pb-3 border-b-2 border-navy-100">{s.title}</h2>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 flex flex-col gap-3 text-sm text-gray-600 leading-relaxed">
              {s.body.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
