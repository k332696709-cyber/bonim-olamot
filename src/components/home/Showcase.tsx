'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { useInView } from './useInView'
import { useCycle, useStackScale, useTyping } from './motion'
import { SmartAssistantMockup } from './SmartAssistantMockup'
import { FREE_START_EN, FREE_START_HE, PACKAGES, PAYMENT_NOT_CONNECTED_EN, PAYMENT_NOT_CONNECTED_HE, packagePriceParts } from '@/constants/packages'

/* ── helpers ─────────────────────────────────────────────────────────────── */

/* ── mockups ─────────────────────────────────────────────────────────────── */

function MatchmakerMockup({ he, live }: { he: boolean; live: boolean }) {
  const step = useCycle(live, 3, 2200)
  const rows = [
    { n: he ? 'ר. ל.' : 'R. L.', a: he ? 'ירושלים' : 'Jerusalem' },
    { n: he ? 'ש. כ.' : 'S. K.', a: he ? 'בני ברק' : 'Bnei Brak' },
    { n: he ? 'מ. ד.' : 'M. D.', a: he ? 'אשדוד' : 'Ashdod' },
    { n: he ? 'י. ג.' : 'Y. G.', a: he ? 'חיפה' : 'Haifa' },
  ]
  const states = [
    { c: 'bg-green-500', t: he ? 'בטיפול' : 'In progress' },
    { c: 'bg-orange-400', t: he ? 'ממתין' : 'Waiting' },
    { c: 'bg-red-500', t: he ? 'דחוף' : 'Urgent' },
  ]
  return (
    <div className="rounded-3xl bg-forest-900/70 ring-1 ring-white/10 p-4 w-full">
      <div className="flex items-center justify-between mb-3 text-xs text-forest-200">
        <span>{he ? 'המועמדים שלי' : 'My candidates'}</span>
        <span className="rounded-md bg-white/10 px-2.5 py-1">{he ? 'הדמיה' : 'Preview'}</span>
      </div>
      <div className="flex flex-col gap-2">
        {rows.map((r, i) => {
          const s = states[(i + step) % 3]
          return (
            <div key={r.n} className="[&:nth-child(4)]:hidden sm:[&:nth-child(4)]:flex flex items-center gap-3 rounded-2xl bg-white/5 px-3 py-2 sm:py-2.5 transition-all duration-700"
              style={{ transform: step % 2 === 0 && i === step % 4 ? 'translateX(6px)' : 'translateX(0)' }}>
              <span className="w-9 h-9 rounded-full bg-white/10 text-white text-sm font-bold flex items-center justify-center">{r.n.charAt(0)}</span>
              <span className="flex-1 text-sm text-white">{r.n}<span className="text-forest-300 text-xs ms-2">{r.a}</span></span>
              <span className="flex items-center gap-2 text-xs text-forest-100 min-w-[84px] justify-end transition-all duration-500">
                <span key={s.t} className={`w-2.5 h-2.5 rounded-full ${s.c} animate-pulse`} />
                {s.t}
              </span>
            </div>
          )
        })}
      </div>
      <div className="mt-3 rounded-2xl bg-forest-500/90 text-white text-xs px-3 py-2 flex items-center justify-between">
        <span>{he ? 'הצעה חדשה ממתינה לאישור' : 'A new proposal awaits approval'}</span>
        <span className="font-bold tabular-nums">{1 + (step % 3)}</span>
      </div>
    </div>
  )
}

function CandidateMockup({ he, live }: { he: boolean; live: boolean }) {
  const name = useTyping(he ? 'שרה כהן' : 'Sarah Cohen', live, 90, 5200)
  const phase = useCycle(live, 4, 1800)
  const pct = [25, 55, 85, 100][phase]
  return (
    <div className="rounded-3xl bg-white p-5 w-full">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-forest-800">{he ? 'שאלון הכרות' : 'Intro form'}</span>
        <span className="text-xs text-forest-400">{he ? 'עמוד 1 מתוך 2' : 'Page 1 of 2'}</span>
      </div>
      <div className="h-2 rounded-full bg-forest-50 overflow-hidden mb-5">
        <div className="h-full rounded-full bg-forest-500 transition-[width] duration-1000" style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs font-semibold text-forest-600 mb-1.5">{he ? 'שם מלא' : 'Full name'}</p>
      <div className="rounded-2xl border border-forest-100 px-4 py-3 text-sm text-forest-800 min-h-[46px]">
        {name}<span className="inline-block w-px h-4 bg-forest-800 align-middle ms-0.5 animate-pulse" />
      </div>
      <div className="grid grid-cols-3 gap-2 mt-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="aspect-square rounded-2xl bg-gradient-to-br from-forest-100 to-forest-50 transition-all duration-700"
            style={{ opacity: phase >= i ? 1 : 0.25, transform: phase >= i ? 'scale(1)' : 'scale(0.92)' }} />
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs rounded-2xl px-3 py-2 transition-colors duration-500"
        style={{ background: phase === 3 ? '#ecfdf3' : '#f1f1f1', color: phase === 3 ? '#15803d' : '#4b5563' }}>
        <span className="font-bold">{phase === 3 ? '✓' : '...'}</span>
        {phase === 3 ? (he ? 'התמונות אושרו והפרופיל מוצג' : 'Photos approved, profile is live') : he ? 'התמונות ממתינות לאישור' : 'Photos await approval'}
      </div>
    </div>
  )
}

function SpotsMockup({ he, live }: { he: boolean; live: boolean }) {
  const q = useTyping(he ? 'בני ברק' : 'Bnei Brak', live, 110, 5200)
  const step = useCycle(live, 3, 2200)
  const chips = he ? ['מסעדות', 'לובי מלון', 'פארקים', 'אחר'] : ['Restaurants', 'Hotel lobby', 'Parks', 'Other']
  const spots = he
    ? [['קפה הנחל', 'בני ברק · תל אביב וגוש דן'], ['לובי מלון הים', 'אשדוד · לכיש'], ['פארק הגן', 'ירושלים']]
    : [['Nahal Cafe', 'Bnei Brak · Gush Dan'], ['Sea Hotel Lobby', 'Ashdod · Lachish'], ['Garden Park', 'Jerusalem']]
  return (
    <div className="rounded-3xl bg-white p-5 w-full">
      <div className="rounded-md border border-forest-100 px-4 py-2.5 text-sm text-forest-800 flex items-center gap-2 mb-3">
        <span className="w-3.5 h-3.5 rounded-full border-2 border-forest-300" />
        <span className="min-h-[20px]">{q}</span>
      </div>
      <div className="flex gap-2 flex-wrap mb-3">
        {chips.map((c, i) => (
          <span key={c} className={`text-xs rounded-md px-3 py-1.5 border transition-all duration-500 ${step === i % 3 ? 'bg-forest-800 text-white border-forest-800 scale-105' : 'border-forest-100 text-forest-500'}`}>{c}</span>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        {spots.map(([n, m], i) => (
          <div key={n} className="rounded-2xl bg-[#f6f6f6] px-4 py-3 transition-all duration-700"
            style={{ opacity: (step + i) % 3 === 0 ? 1 : 0.55, transform: (step + i) % 3 === 0 ? 'translateX(0)' : 'translateX(-6px)' }}>
            <p className="text-sm font-bold text-forest-800">{n}</p>
            <p className="text-xs text-forest-400">{m}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/** The four packages as a demo: a ladder whose steps light up one after another, with what each step adds underneath. */
function PackagesMockup({ he, live }: { he: boolean; live: boolean }) {
  const step = useCycle(live, PACKAGES.length, 2800)
  const active = PACKAGES[step]
  const activePrice = packagePriceParts(active, he)
  const activeLines = he ? active.shortHe : active.shortEn
  return (
    <div className="rounded-3xl bg-forest-900/70 ring-1 ring-white/10 p-4 w-full">
      <style>{`@keyframes pkgIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }`}</style>
      <div className="flex items-center justify-between mb-3 text-xs text-forest-200">
        <span>{he ? 'החבילות' : 'Packages'}</span>
        <span className="rounded-md bg-white/10 px-2.5 py-1">{he ? 'הדמיה' : 'Preview'}</span>
      </div>

      <div className="flex flex-col gap-2">
        {PACKAGES.map((p, i) => {
          const on = i === step
          const name = (he ? p.nameHe : p.nameEn).split(' · ')[1] ?? (he ? p.nameHe : p.nameEn)
          const price = packagePriceParts(p, he)
          return (
            <div
              key={p.level}
              className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-all duration-700 ${on ? 'bg-white text-forest-800 scale-[1.03]' : 'bg-white/5 text-white'}`}
            >
              <span className={`w-8 h-8 shrink-0 rounded-full font-display text-sm flex items-center justify-center transition-colors duration-700 ${on ? 'bg-forest-500 text-white' : 'bg-white/10 text-white'}`}>{p.level}</span>
              <span className="flex-1 min-w-0 text-sm font-semibold leading-tight">{name}</span>
              <span className="hidden sm:flex gap-1" aria-hidden="true">
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} className={`h-1.5 w-4 rounded-full transition-colors duration-700 ${n <= p.level ? (on ? 'bg-forest-500' : 'bg-ember-400') : (on ? 'bg-forest-100' : 'bg-white/15')}`} />
                ))}
              </span>
              {price.free ? (
                <span className="text-sm font-bold whitespace-nowrap">{price.free.main}</span>
              ) : (
                // The monthly price is the headline; the half-year commitment stays right next to it.
                <span className="text-end leading-tight whitespace-nowrap">
                  <span className="block">
                    <span className="text-base font-bold tabular-nums">{price.monthly}</span>{' '}
                    <span className="text-xs font-semibold">{price.unit}</span>
                  </span>
                  <span className="block text-xs font-semibold opacity-90">{price.commitment}</span>
                </span>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-3 rounded-2xl bg-white/5 p-3.5 min-h-[10.5rem]">
        <div key={step} style={{ animation: 'pkgIn 0.6s ease both' }}>
          {activePrice.free
            ? <p className="text-xs text-forest-200 leading-snug mb-2">{activePrice.free.sub}</p>
            : <p className="text-sm text-forest-100 leading-snug mb-2">{activePrice.oneTime}</p>}
          <ul className="flex flex-col gap-1.5">
            {activeLines.map((l) => (
              <li key={l} className="flex items-start gap-2 text-sm text-white leading-snug">
                <span className="text-ember-400" aria-hidden="true">+</span>
                {l}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

/* ── stacked cards ───────────────────────────────────────────────────────── */

interface Card {
  id: string
  tone: 'dark' | 'light'
  badge: string
  title: [string, string]
  text: string
  cta?: { label: string; href: string }
  note?: string
  mock: (he: boolean, live: boolean, locale: string) => React.ReactNode
}

export function Showcase({ locale }: { locale: string }) {
  const he = locale === 'he'
  const listRef = useRef<HTMLDivElement>(null)

  const cards: Card[] = [
    {
      id: 'matchmakers', tone: 'dark',
      badge: he ? 'לשדכנים' : 'For matchmakers',
      title: he ? ['כל המועמדים, ', 'בלוח אחד.'] : ['Every candidate, ', 'one dashboard.'],
      text: he
        ? 'סטטוס לכל מועמד, הצעות שממתינות, ומה נתקע. הלוח מראה לכל שדכן מה עשה ומה נשאר לו לעשות.'
        : 'A status for each candidate, pending proposals and what is stuck. Each matchmaker sees what was done and what is left.',
      cta: { label: he ? 'הרשמת שדכנים' : 'Matchmaker sign-up', href: `/${locale}/register/matchmaker` },
      mock: (h, l) => <MatchmakerMockup he={h} live={l} />,
    },
    {
      id: 'candidates', tone: 'light',
      badge: he ? 'למיועדים ולמיועדות' : 'For candidates',
      title: he ? ['נרשמים פעם אחת, ', 'והפרופיל מוכן.'] : ['Sign up once, ', 'your profile is ready.'],
      text: he
        ? 'שאלון אחד, עד 5 תמונות, והפרופיל שלכם מופיע מיד. רק התמונות עוברות בדיקה לפני שהן מוצגות.'
        : 'One form, up to 5 photos, and your profile appears at once. Only photos are reviewed before they show.',
      cta: { label: he ? 'להרשמה' : 'Sign up', href: `/${locale}/register/male` },
      mock: (h, l) => <CandidateMockup he={h} live={l} />,
    },
    {
      id: 'spots', tone: 'dark',
      badge: he ? 'מקומות לדייט' : 'Date spots',
      title: he ? ['מקום מתאים ', 'בכל עיר.'] : ['A fitting place ', 'in every city.'],
      text: he
        ? 'מחפשים לפי עיר, אזור, שם מסעדה או סוג מקום, ומוצאים מקום שקט ונעים לפגישה.'
        : 'Search by city, region, restaurant name or type, and find a calm, pleasant place to meet.',
      cta: { label: he ? 'למקומות לדייט' : 'Browse spots', href: `/${locale}/date-spots` },
      mock: (h, l) => <SpotsMockup he={h} live={l} />,
    },
    {
      id: 'assistant', tone: 'light',
      badge: he ? 'העוזר החכם' : 'Smart assistant',
      title: he ? ['ספרו מה מחפשים. ', 'העוזר יעזור לדייק.'] : ['Tell us what you look for. ', 'The assistant helps refine.'],
      text: he
        ? 'אחרי ההרשמה, העוזר החכם מדרג הצעות לפי הבקשות שלכם. פרטי הקשר לא מוצגים באתר, ונמסרים רק אחרי עניין הדדי.'
        : 'After sign-up, the smart assistant ranks suggestions by what you describe. Contact details are not shown on the site and are passed on only after mutual interest.',
      cta: { label: he ? 'לעוזר החכם' : 'Open the assistant', href: `/${locale}/smart-match` },
      mock: (_h, _l, loc) => <SmartAssistantMockup locale={loc} />,
    },
    {
      id: 'packages', tone: 'dark',
      badge: he ? 'החבילות' : 'Packages',
      title: he ? ['ארבע חבילות. ', 'בוחרים אחת.'] : ['Four packages. ', 'Pick one.'],
      text: he
        ? `${FREE_START_HE} מי שרוצה ליווי אישי מוסיף חבילה. את החבילה בוחרים בהרשמה, אחרי שבוחרים מיועד או מיועדת.`
        : `${FREE_START_EN} Add a package for personal guidance. You pick it when you register, after choosing man or woman.`,
      note: he ? PAYMENT_NOT_CONNECTED_HE : PAYMENT_NOT_CONNECTED_EN,
      mock: (h, l) => <PackagesMockup he={h} live={l} />,
    },
  ]

  useStackScale(listRef)

  return (
    <section className="px-3 sm:px-4 pt-20 sm:pt-28 pb-24 bg-sand" dir={he ? 'rtl' : 'ltr'}>
      <div className="mb-10 sm:mb-14 max-w-5xl mx-auto">
        <p className="text-sm font-semibold text-forest-500 mb-3">{he ? 'מה יש כאן' : 'WHAT IS HERE'}</p>
        <h2 className="text-5xl sm:text-7xl text-forest-800 leading-none">
          {he ? 'מערכת אחת, לכולם.' : 'One system, for everyone.'}
        </h2>
      </div>

      <div ref={listRef} className="max-w-5xl mx-auto flex flex-col gap-6">
        {cards.map((c, i) => (
          <StackCard key={c.id} card={c} index={i} total={cards.length} he={he} locale={locale} />
        ))}
      </div>
    </section>
  )
}

function StackCard({ card, index, total, he, locale }: { card: Card; index: number; total: number; he: boolean; locale: string }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.25)
  const dark = card.tone === 'dark'
  return (
    <div
      ref={ref}
      data-stack
      className={`sticky overflow-hidden origin-top will-change-transform rounded-3xl ${dark ? 'panel-dark text-white' : 'bg-white text-forest-800'}`}
      style={{ top: `calc(6rem + ${index * 0.9}rem)`, zIndex: index + 1 }}
    >
      <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8 lg:gap-12 items-center p-5 sm:p-10 lg:p-14 lg:min-h-[420px]">
        <div className="text-start">
          <div className="flex items-center gap-3 mb-3 sm:mb-5">
            <span className={`text-xs font-semibold rounded-md px-3 py-1.5 ${dark ? 'bg-white/10 text-forest-100 ring-1 ring-white/15' : 'bg-forest-50 text-forest-600'}`}>{card.badge}</span>
            <span className="font-mono text-xs tabular-nums text-forest-300" dir="ltr">
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>
          <h3 className="text-[2.1rem] sm:text-6xl leading-[1.02] mb-3 sm:mb-4">
            {card.title[0].trimEnd()}{' '}
            <span className={dark ? 'text-ember-400' : 'text-forest-500'}>{card.title[1]}</span>
          </h3>
          <p className={`text-base sm:text-lg max-w-md mb-4 sm:mb-7 ${dark ? 'text-forest-100' : 'text-forest-500'}`}>{card.text}</p>
          {card.cta && (
            <Link
              href={card.cta.href}
              className={`inline-flex items-center gap-2 rounded-lg h-11 sm:h-12 px-6 sm:px-7 text-base font-display transition-colors ${
                dark ? 'bg-ember-400 hover:bg-ember-300 text-forest-900' : 'bg-forest-800 hover:bg-forest-700 text-white'
              }`}
            >
              {card.cta.label} <span aria-hidden>{he ? '←' : '→'}</span>
            </Link>
          )}
          {card.note && <p className={`text-xs max-w-md leading-snug ${dark ? 'text-forest-200' : 'text-forest-400'}`}>{card.note}</p>}
        </div>
        <div className="w-full max-w-md mx-auto lg:max-w-none">{card.mock(he, inView, locale)}</div>
      </div>
    </div>
  )
}
