'use client'

import { useRef } from 'react'
import { SUPPORT_SCOPE_EN, SUPPORT_SCOPE_HE } from '@/constants/packages'
import { useInView } from './useInView'
import { useCycle, useStackScale } from './motion'

/* ── small live visuals, one per step ───────────────────────────────────── */

function FormVisual({ he, live }: { he: boolean; live: boolean }) {
  const step = useCycle(live, 4, 1300)
  const rows = he ? ['שם ופרטים', 'ערכים ואופי', 'אורח חיים', 'תמונות'] : ['Name & details', 'Values & character', 'Lifestyle', 'Photos']
  return (
    <div className="rounded-3xl bg-white/10 ring-1 ring-white/15 p-4 w-full flex flex-col gap-2.5">
      {rows.map((r, i) => (
        <div key={r} className="flex items-center gap-3">
          <span className={`w-6 h-6 shrink-0 rounded-full text-xs font-bold flex items-center justify-center transition-colors duration-500 ${i <= step ? 'bg-ember-400 text-forest-900' : 'bg-white/15 text-white/50'}`}>
            {i <= step ? '✓' : i + 1}
          </span>
          <div className="flex-1">
            <p className="text-xs text-forest-100 mb-1">{r}</p>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full rounded-full bg-ember-400 transition-[width] duration-1000" style={{ width: i < step ? '100%' : i === step ? '60%' : '0%' }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function ReviewVisual({ he, live }: { he: boolean; live: boolean }) {
  const step = useCycle(live, 4, 1300)
  const items = he ? ['ערכים תואמים', 'אופי משלים', 'אורח חיים קרוב'] : ['Matching values', 'Complementary character', 'Close lifestyle']
  return (
    <div className="rounded-3xl bg-[#f6f6f6] p-4 w-full flex flex-col gap-2.5">
      {items.map((t, i) => (
        <div key={t} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 transition-all duration-500"
          style={{ opacity: i <= step ? 1 : 0.4, transform: i <= step ? 'translateX(0)' : 'translateX(-8px)' }}>
          <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center transition-colors duration-500 ${i <= step ? 'bg-green-500 text-white' : 'bg-forest-100 text-forest-400'}`}>{i <= step ? '✓' : ''}</span>
          <span className="text-sm text-forest-800">{t}</span>
        </div>
      ))}
      <div className="rounded-2xl bg-forest-800 text-white text-sm px-3 py-2.5 flex items-center justify-between transition-opacity duration-500" style={{ opacity: step === 3 ? 1 : 0.35 }}>
        <span>{he ? 'נמצאו מועמדים מתאימים' : 'Compatible candidates found'}</span>
        <span className="font-bold tabular-nums">3</span>
      </div>
    </div>
  )
}

function ProposalVisual({ he, live }: { he: boolean; live: boolean }) {
  const step = useCycle(live, 3, 1700)
  const labels = he ? ['ההצעה נשלחה', 'צד אחד מעוניין', 'שני הצדדים מעוניינים'] : ['Proposal sent', 'One side interested', 'Both sides interested']
  return (
    <div className="rounded-3xl bg-white/10 ring-1 ring-white/15 p-5 w-full">
      <div className="flex items-center justify-between gap-2 mb-5">
        <span className={`w-14 h-14 rounded-full font-bold text-lg flex items-center justify-center transition-all duration-500 ${step >= 1 ? 'bg-ember-400 text-forest-900 scale-110' : 'bg-white/15 text-white'}`}>{he ? 'ר' : 'R'}</span>
        <div className="flex-1 h-0.5 bg-white/15 relative overflow-hidden rounded-full">
          <div className="absolute inset-y-0 start-0 bg-ember-400 transition-[width] duration-1000" style={{ width: step === 0 ? '10%' : step === 1 ? '50%' : '100%' }} />
        </div>
        <span className={`w-14 h-14 rounded-full font-bold text-lg flex items-center justify-center transition-all duration-500 ${step >= 2 ? 'bg-ember-400 text-forest-900 scale-110' : 'bg-white/15 text-white'}`}>{he ? 'מ' : 'M'}</span>
      </div>
      <div className="text-center text-sm rounded-2xl bg-white/10 px-3 py-2.5 text-white" key={step}>{labels[step]}</div>
    </div>
  )
}

function SupportVisual({ he, live }: { he: boolean; live: boolean }) {
  const stages = he
    ? ['בדיקה', 'הצעה', "פגישה א'", "פגישה ב'", 'עוד פגישות', 'סגירת ווארט']
    : ['Check', 'Proposal', 'Meeting 1', 'Meeting 2', 'More meetings', 'Engagement']
  const step = useCycle(live, stages.length, 1300)
  const last = stages.length - 1
  return (
    <div className="rounded-3xl bg-[#f6f6f6] p-4 sm:p-5 w-full">
      <div className="relative flex items-start justify-between">
        <div className="absolute top-3 inset-x-[26px] h-0.5 bg-forest-100">
          <div className="h-full bg-forest-500 transition-[width] duration-1000" style={{ width: `${(step / last) * 100}%` }} />
        </div>
        {stages.map((st, i) => (
          <div key={st} className="relative flex flex-col items-center gap-2 w-[52px]">
            <span className={`w-6 h-6 rounded-full border-2 transition-all duration-500 ${i <= step ? 'bg-forest-500 border-forest-500 scale-110' : 'bg-white border-forest-200'}`} />
            <span className={`text-[10px] text-center leading-tight transition-colors ${i <= step ? 'text-forest-800 font-semibold' : 'text-forest-300'}`}>{st}</span>
          </div>
        ))}
      </div>
      <p className="text-center text-sm text-forest-700 mt-5">{he ? 'ליווי עד תום החבילה או הווארט, המוקדם מביניהם' : 'Support until the end of the package or the vort, whichever comes first'}</p>
    </div>
  )
}

/* ── the stacked cards ──────────────────────────────────────────────────── */

export function HowItWorks({ locale }: { locale: string }) {
  const he = locale === 'he'
  const listRef = useRef<HTMLDivElement>(null)
  useStackScale(listRef)

  const steps = [
    {
      tone: 'dark' as const,
      title: he ? 'הרשמה ויצירת פרופיל' : 'Register & create a profile',
      text: he ? 'המועמד או המועמדת ממלאים שאלון מפורט הכולל ערכים, אופי ואורח חיים.' : 'Candidates complete a detailed questionnaire covering values, character and lifestyle.',
      visual: (live: boolean) => <FormVisual he={he} live={live} />,
    },
    {
      tone: 'light' as const,
      title: he ? 'סקירה אישית על ידי שדכן או שדכנית' : 'Personal review by a matchmaker',
      text: he ? 'שדכן או שדכנית עוברים על הפרופיל ובודקים אילו מועמדים עשויים להתאים.' : 'A matchmaker reviews the profile and checks which candidates may be a fit.',
      visual: (live: boolean) => <ReviewVisual he={he} live={live} />,
    },
    {
      tone: 'dark' as const,
      title: he ? 'הצעת שידוך' : 'Match proposal',
      text: he ? 'ההצעה מוצגת לשני הצדדים בכבוד, בלי פרטי קשר. כל הכרעה בידי המועמד או המועמדת.' : 'The proposal is presented to both parties with respect, without contact details. Every decision belongs to the candidate.',
      visual: (live: boolean) => <ProposalVisual he={he} live={live} />,
    },
    {
      tone: 'light' as const,
      title: he ? 'ליווי לפי החבילה' : 'Support by package',
      text: he ? `אנו לצד המועמדים בשלבי התהליך, לפי החבילה שנבחרה. ${SUPPORT_SCOPE_HE}` : `We are at candidates’ side through the stages of the process, according to the chosen package. ${SUPPORT_SCOPE_EN}`,
      visual: (live: boolean) => <SupportVisual he={he} live={live} />,
    },
  ]

  return (
    <section className="px-3 sm:px-4 pt-10 sm:pt-16 pb-24 bg-sand" dir={he ? 'rtl' : 'ltr'}>
      <div className="mb-10 sm:mb-14 max-w-5xl mx-auto">
        <p className="text-sm font-semibold text-forest-500 mb-3">{he ? 'התהליך' : 'THE PROCESS'}</p>
        <h2 className="text-5xl sm:text-7xl text-forest-800 leading-none">{he ? 'איך זה עובד.' : 'How it works.'}</h2>
      </div>

      <div ref={listRef} className="max-w-5xl mx-auto flex flex-col gap-6">
        {steps.map((s, i) => (
          <StepCard key={i} index={i} total={steps.length} {...s} />
        ))}
      </div>
    </section>
  )
}

function StepCard({ index, total, tone, title, text, visual }: {
  index: number; total: number; tone: 'dark' | 'light'; title: string; text: string; visual: (live: boolean) => React.ReactNode
}) {
  const { ref, inView } = useInView<HTMLDivElement>(0.25)
  const dark = tone === 'dark'
  return (
    <div
      ref={ref}
      data-stack
      className={`sticky overflow-hidden origin-top will-change-transform rounded-3xl ${dark ? 'panel-dark text-white' : 'bg-white text-forest-800'}`}
      style={{ top: `calc(6rem + ${index * 0.9}rem)`, zIndex: index + 1 }}
    >
      <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8 lg:gap-12 items-center p-5 sm:p-10 lg:p-14 lg:min-h-[360px]">
        <div className="text-start">
          <div className="flex items-center gap-3 mb-3 sm:mb-5">
            <span className={`font-display text-6xl sm:text-7xl leading-none tabular-nums ${dark ? 'text-ember-400' : 'text-forest-500'}`} dir="ltr">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="font-mono text-xs tabular-nums opacity-60" dir="ltr">
              {index + 1} / {total}
            </span>
          </div>
          <h3 className="text-[2rem] sm:text-5xl leading-[1.05] mb-3">{title}</h3>
          <p className={`text-base sm:text-lg max-w-md ${dark ? 'text-forest-100' : 'text-forest-500'}`}>{text}</p>
        </div>
        <div className="w-full max-w-md mx-auto lg:max-w-none">{visual(inView)}</div>
      </div>
    </div>
  )
}
