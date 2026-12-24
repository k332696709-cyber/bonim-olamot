import { pageTitle } from '@/lib/seo'
import Link from 'next/link'
import { fetchPublishedSpots } from '@/lib/dateSpots'
import { PageHero } from '@/components/layout/PageHero'
import { DateSpotsClient } from '@/components/date-spots/DateSpotsClient'
import { DATE_SPOTS_NOTICE_EN, DATE_SPOTS_NOTICE_HE } from '@/constants/dateSpotsNotice'

export const generateMetadata = pageTitle("מקומות לדייטים", "Date places", "רשימה ראשונית של מקומות לפגישה ראשונה, לפי עיר וסוג.", "An initial list of places for a first date, by city and type.")

export const dynamic = 'force-dynamic'

export default async function DateSpotsPage({ params: { locale } }: { params: { locale: string } }) {
  const isHe = locale === 'he'
  const spots = await fetchPublishedSpots()
  const regionCount = new Set(spots.map((s) => s.region)).size
  const categoryCount = new Set(spots.map((s) => s.category)).size
  // The cities that really have places, most places first (never a city with none).
  const cityCounts = new Map<string, number>()
  for (const s of spots) cityCounts.set(s.city, (cityCounts.get(s.city) ?? 0) + 1)
  const topCities = Array.from(cityCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([c]) => c)

  return (
    <div className="min-h-screen bg-sand" dir={isHe ? 'rtl' : 'ltr'}>

      {/* ── Hero header ── */}
      <PageHero
        title={isHe ? 'מנוע חיפוש מקומות לדייטים' : 'Date-Spot Finder'}
        subtitle={isHe
          ? 'רעיונות למקומות לפגישה ראשונה: לוביות מלון, פארקים ומקומות שקטים, לפי עיר וסוג'
          : 'Ideas for places for a first date: hotel lobbies, parks and quiet spots, by city and type'}
        chips={topCities}
      >
        <div className="flex items-center justify-center gap-8 text-sm text-forest-200">
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold text-white">{spots.length}</span>
            <span>{isHe ? 'מקומות' : 'Spots'}</span>
          </div>
          <div className="w-px h-8 bg-forest-600" />
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold text-white">{regionCount}</span>
            <span>{isHe ? 'אזורים' : 'Regions'}</span>
          </div>
          <div className="w-px h-8 bg-forest-600" />
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold text-white">{categoryCount}</span>
            <span>{isHe ? 'קטגוריות' : 'Categories'}</span>
          </div>
        </div>
      </PageHero>

      {/* ── Tips strip ── */}
      <div className="bg-forest-600 text-white px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-3 flex-wrap justify-center text-sm">
          <span className="font-bold">{isHe ? 'טיפ:' : 'Tip:'}</span>
          <span>
            {isHe
              ? 'לפגישה ראשונה — לובי מלון או בית קפה שקט. לפגישות מתקדמות — מסעדת שף או טיול בטבע.'
              : 'For a first date — a hotel lobby or quiet café. For later dates — a chef restaurant or nature walk.'}
          </span>
        </div>
      </div>

      {/* ── The list is a sample for now: say so ── */}
      <div className="bg-white border-b border-forest-100 px-4 py-3 text-center text-sm text-forest-700">
        <strong className="font-bold">{isHe ? 'רשימה לדוגמה. ' : 'Sample list. '}</strong>
        {isHe ? DATE_SPOTS_NOTICE_HE : DATE_SPOTS_NOTICE_EN}
      </div>

      {/* ── Main content ── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <DateSpotsClient spots={spots} locale={locale} />
      </main>

      {/* ── Footer CTA ── */}
      <div className="border-t border-gray-200 bg-white py-10 text-center px-4">
        <p className="text-gray-600 text-sm mb-4">
          {isHe ? 'יודע על מקום מעולה שלא מופיע כאן?' : 'Know a great spot not listed here?'}
        </p>
        <a
          href="mailto:b.w008833@gmail.com?subject=הצעת מקום לדייט"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-forest-800 hover:bg-forest-700
            text-white text-sm font-semibold transition-colors"
        >
          {isHe ? 'שלח הצעה' : 'Suggest a spot'}
        </a>
        <div className="mt-6">
          <Link href={`/${locale}`} className="text-xs text-gray-400 hover:text-forest-500 transition-colors">
            {isHe ? '← חזרה לדף הבית' : '← Back to home'}
          </Link>
        </div>
      </div>
    </div>
  )
}
