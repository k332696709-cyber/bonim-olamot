import Link from 'next/link'
import { MyProposalsButton } from '@/components/home/MyProposalsButton'
import { EngagementsSection } from '@/components/engagements/EngagementsSection'
import { PackagesSection } from '@/components/home/PackagesSection'
import { Showcase } from '@/components/home/Showcase'
import { HowItWorks } from '@/components/home/HowItWorks'
import { Reveal } from '@/components/home/Reveal'
import { WordBand } from '@/components/home/WordBand'
import { IntroSplash } from '@/components/home/IntroSplash'
import { ContactRise } from '@/components/home/ContactRise'
import { Faq } from '@/components/home/Faq'
import { getT } from '@/lib/i18n/translations'
import { fetchPublishedSpots } from '@/lib/dateSpots'
import { CATEGORY_LABELS } from '@/types/dateSpots'

const pill =
  'inline-flex items-center justify-center gap-2 font-display rounded-full border-2 transition-colors duration-150'

export const dynamic = 'force-dynamic'

export default async function HomePage({ params: { locale } }: { params: { locale: string } }) {
  const T = getT(locale)
  const isHe = locale === 'he'
  const arrow = isHe ? '←' : '→'

  const previewSpots = (await fetchPublishedSpots()).slice(0, 3)

  const marqueeWords = isHe
    ? ['שידוכים', 'ייעוץ', 'גיבוש', 'טיפים', 'ועוד']
    : ['Matchmaking', 'Counseling', 'Group events', 'Tips', 'And more']

  return (
    <div className="flex flex-col" dir={isHe ? 'rtl' : 'ltr'}>
      <IntroSplash title={isHe ? 'בונים עולמות' : 'Bonim Olamot'} subtitle={isHe ? 'אתר שידוכים מתקדם לקהילה החרדית' : 'Advanced matchmaking for the Haredi community'} />

      {/* ══ 1. Hero: one flat field in the brand blue ═══════════════════════════ */}
      <section className="relative overflow-hidden hero-dark text-white px-4 pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="relative max-w-6xl mx-auto">
          <p className="font-mono text-xs sm:text-sm tracking-widest text-white/70 border-b border-white/25 pb-3 mb-10 sm:mb-14">
            {isHe ? 'אתר שידוכים מתקדם לקהילה החרדית' : 'ADVANCED MATCHMAKING FOR THE HAREDI COMMUNITY'}
          </p>

          <h1 className="leading-[0.95] text-[3.4rem] sm:text-8xl lg:text-[9.5rem]">
            <span className="block">{isHe ? 'הגיע הזמן לבנות' : 'Time to build'}</span>
            <span className="block text-burgundy-300">{isHe ? 'עולמות.' : 'worlds.'}</span>
          </h1>

          <p className="mt-8 max-w-lg text-lg sm:text-xl leading-snug text-white/90">
            {isHe
              ? 'ארגון בונים עולמות: הרשמה פשוטה, שדכנים מקצועיים והתאמה חכמה. הכל במקום אחד.'
              : 'Bonim Olamot: simple registration, professional matchmakers and smart matching, all in one place.'}
          </p>

          <div className="mt-8"><MyProposalsButton locale={locale} /></div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href={`/${locale}/register/male`}
              className={`${pill} h-14 px-9 text-lg bg-burgundy-400 text-white border-burgundy-400 hover:bg-burgundy-300 hover:border-burgundy-300`}
            >
              {T.home.male} <span aria-hidden>{arrow}</span>
            </Link>
            <Link
              href={`/${locale}/register/female`}
              className={`${pill} h-14 px-9 text-lg bg-white text-navy-700 border-white hover:bg-navy-50`}
            >
              {T.home.female} <span aria-hidden>{arrow}</span>
            </Link>
            <Link
              href={`/${locale}/register/matchmaker`}
              className="font-display text-lg px-2 py-3 underline underline-offset-8 decoration-2 hover:decoration-white/50"
            >
              {isHe ? 'לשדכנים' : 'For matchmakers'}
            </Link>
          </div>

          {/* one round sticker per page: the only circle on the site */}
          <div
            className="hidden sm:flex absolute bottom-2 end-4 lg:end-10 w-36 h-36 rounded-full bg-burgundy-400 text-white items-center justify-center text-center text-xl leading-tight -rotate-12 font-display"
            aria-hidden="true"
          >
            {isHe ? <>להתחיל<br />בחינם</> : <>Start<br />free</>}
          </div>
        </div>
      </section>

      {/* ══ Marquee strip ══════════════════════════════════════════════════════ */}
      <WordBand words={marqueeWords} />

      {/* ══ Showcase: stacked animated cards ═══════════════════════════════════ */}
      <Showcase locale={locale} />

      {/* ══ How it works: stacked animated steps ═══════════════════════════════ */}
      <HowItWorks locale={locale} />

      {/* ══ 2. Candidates: two flat colour fields side by side ═══════════════════ */}
      <section className="bg-sand">
        <div className="max-w-6xl mx-auto px-4 pt-20 sm:pt-28 pb-10">
          <p className="font-mono text-xs tracking-widest text-burgundy-500 mb-4">
            {isHe ? 'הרשמת מועמדים' : 'CANDIDATE REGISTRATION'}
          </p>
          <h2 className="text-5xl sm:text-7xl leading-none text-navy-800">{isHe ? 'מתחילים את המסע.' : 'Start your journey.'}</h2>
        </div>
        <Reveal className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 px-3 sm:px-4 max-w-6xl mx-auto pb-4">
          <Link
            href={`/${locale}/register/male`}
            className="group flex flex-col justify-between gap-12 px-6 sm:px-12 py-12 panel-dark text-white rounded-[2rem] min-h-[22rem]"
          >
            <div>
              <p className="font-display text-5xl sm:text-6xl leading-none">{T.home.male}</p>
              <p className="mt-4 max-w-sm text-white/80 text-lg leading-snug">{T.home.maleDesc}</p>
            </div>
            <span className={`${pill} self-start h-12 px-7 text-base bg-white text-navy-700 border-white group-hover:bg-transparent group-hover:text-white`}>
              {T.home.maleCta} <span aria-hidden>{arrow}</span>
            </span>
          </Link>
          <Link
            href={`/${locale}/register/female`}
            className="group flex flex-col justify-between gap-12 px-6 sm:px-12 py-12 bg-white text-navy-800 rounded-[2rem] min-h-[22rem]"
          >
            <div>
              <p className="font-display text-5xl sm:text-6xl leading-none text-burgundy-600">{T.home.female}</p>
              <p className="mt-4 max-w-sm text-navy-500 text-lg leading-snug">{T.home.femaleDesc}</p>
            </div>
            <span className={`${pill} self-start h-12 px-7 text-base bg-burgundy-500 text-white border-burgundy-500 group-hover:bg-burgundy-600 group-hover:border-burgundy-600`}>
              {T.home.femaleCta} <span aria-hidden>{arrow}</span>
            </span>
          </Link>
        </Reveal>
      </section>

      {/* ══ The four packages: short cards; a click leads to registration with that package picked ══ */}
      <PackagesSection locale={locale} />

      {/* ══ Questions and answers ═══════════════════════════════════════════ */}
      <Faq he={isHe} />

      {/* ══ 3. Matchmaker Corner (blue field, rounded) ═══════════════════════ */}
      <section className="px-3 sm:px-4 py-6">
        <Reveal className="max-w-6xl mx-auto panel-dark text-white rounded-[2rem] sm:rounded-[2.5rem] px-6 sm:px-14 py-16 sm:py-24">
          <h2 className="text-5xl sm:text-8xl leading-[0.95] mb-6">
            {isHe ? <>קורנר<br /><span className="text-burgundy-300">השדכנים</span></> : <>Matchmaker<br /><span className="text-burgundy-300">Corner</span></>}
          </h2>
          <p className="text-white/80 text-lg sm:text-xl mb-10 max-w-xl leading-snug">
            {isHe
              ? 'שדכן או שדכנית? הצטרפו לרשת השדכנים של בונים עולמות ועזרו לבנות עולמות'
              : 'Are you a matchmaker? Join our network and help build families'}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={`/${locale}/register/matchmaker`}
              className={`${pill} h-14 px-9 text-lg bg-burgundy-400 text-white border-burgundy-400 hover:bg-burgundy-300 hover:border-burgundy-300`}
            >
              {isHe ? 'הרשמת שדכנים' : 'Matchmaker Registration'} <span aria-hidden>{arrow}</span>
            </Link>
            <Link
              href={`/${locale}/login`}
              className={`${pill} h-14 px-9 text-lg border-white/30 text-white hover:bg-white/10`}
            >
              {isHe ? 'כניסת שדכנים' : 'Matchmaker Login'}
            </Link>
          </div>
        </Reveal>
      </section>

      {/* ══ Closed matches: engagement announcements ═════════════════════════ */}
      <EngagementsSection locale={locale} />

      {/* ══ 4. Dating Spots: rows separated by lines, no cards ═══════════════ */}
      <section className="bg-sand px-4 py-20 sm:py-28">
        <div className="max-w-6xl mx-auto">
          <div className="mb-10">
            <h2 className="text-5xl sm:text-7xl leading-none text-navy-800 mb-4">{isHe ? 'מקומות לדייט' : 'Dating Spots'}</h2>
            <p className="text-navy-600 text-lg max-w-lg">
              {isHe
                ? 'מקומות מומלצים לפגישות שידוכים ברחבי הארץ'
                : 'Recommended venues for first dates across the country'}
            </p>
          </div>

          <Reveal className="grid grid-cols-1 sm:grid-cols-3 border-t border-navy-200 mb-10">
            {previewSpots.map((spot, i) => {
              const cat = CATEGORY_LABELS[spot.category]
              return (
                <div
                  key={spot.id}
                  className={`py-6 sm:px-6 flex flex-col gap-3 border-b sm:border-b-0 border-navy-100 ${i > 0 ? 'sm:border-s sm:border-navy-100' : 'sm:ps-0'}`}
                >
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-wide text-navy-600">
                    <span className="rounded-full bg-navy-800 text-white px-3 py-1">{isHe ? cat.he : cat.en}</span>
                    {spot.kosher && <span className="rounded-full bg-burgundy-400 text-white px-3 py-1">{isHe ? '✓ כשר' : '✓ Kosher'}</span>}
                    {spot.sponsored && <span className="rounded-full border border-navy-800 px-3 py-1">{isHe ? 'שותף' : 'Partner'}</span>}
                  </div>
                  <div>
                    <h3 className="text-2xl text-navy-800 leading-tight">{spot.name}</h3>
                    <p className="text-sm text-navy-500 mt-0.5">{spot.city}</p>
                  </div>
                  <p className="text-navy-700 leading-snug line-clamp-3 flex-1">{spot.vibe}</p>
                  {spot.priceRange && <span className="font-mono text-xs text-navy-500">{spot.priceRange}</span>}
                </div>
              )
            })}
          </Reveal>

          <Link
            href={`/${locale}/date-spots`}
            className={`${pill} h-14 px-9 text-lg bg-navy-800 text-white border-navy-800 hover:bg-navy-700 hover:border-navy-700`}
          >
            {isHe ? 'לכל המקומות' : 'View All Spots'} <span aria-hidden>{arrow}</span>
          </Link>
        </div>
      </section>

      {/* ══ 5. Contact ═══════════════════════════════════════════════════════ */}
      <ContactRise he={isHe} />

    </div>
  )
}
