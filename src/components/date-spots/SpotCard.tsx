'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { getSession } from '@/lib/auth/session'
import type { DateSpot } from '@/types/dateSpots'
import { CATEGORY_LABELS, DATE_STAGES, DATE_STAGE_LABELS } from '@/types/dateSpots'
import { StarDisplay, StarInput } from './StarRating'

const isHttpUrl = (v: string) => v.startsWith('https://') || v.startsWith('http://')

// ─── Review form ──────────────────────────────────────────────────────────────

/**
 * Candidates who went to a place write a review here. It needs a signed-in, registered candidate
 * (the server checks it); the author appears only as "בחור" or "בחורה".
 */
function ReviewForm({
  spotId,
  onSaved,
  locale,
}: {
  spotId: string
  onSaved: (review: DateSpot['reviews'][number], updated: boolean) => void
  locale: string
}) {
  const isHe = locale === 'he'
  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    createClient().auth.getSession().then(({ data }) => setSignedIn(!!data.session))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (rating === 0) return setError(isHe ? 'יש לבחור דירוג בכוכבים.' : 'Please choose a star rating.')
    if (text.trim().length < 3) return setError(isHe ? 'יש לכתוב כמה מילים על החוויה.' : 'Please write a few words about your experience.')
    setBusy(true)
    try {
      const { data } = await createClient().auth.getSession()
      const res = await fetch('/api/date-spots/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
        body: JSON.stringify({ spotId, rating, text }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) { setError(json?.message ?? (isHe ? 'השמירה נכשלה. נסו שוב.' : 'Saving failed. Please try again.')); return }
      onSaved(json.review, !!json.updated)
      setRating(0); setText('')
    } catch {
      setError(isHe ? 'השמירה נכשלה. בדקו את החיבור ונסו שוב.' : 'Saving failed. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  if (signedIn === null) return null
  if (!signedIn) {
    return (
      <div className="pt-4 border-t border-gray-100 text-xs text-gray-500 text-center" dir={isHe ? 'rtl' : 'ltr'}>
        {isHe ? 'ביקורות נכתבות על ידי מועמדים רשומים שיצאו למקום. ' : 'Reviews are written by registered candidates who went there. '}
        <Link href={`/${locale}/login`} className="underline text-forest-700 font-semibold">{isHe ? 'כניסה' : 'Sign in'}</Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 pt-4 border-t border-gray-100" dir={isHe ? 'rtl' : 'ltr'}>
      <p className="text-sm font-bold text-forest-700">{isHe ? 'הוספת ביקורת' : 'Add a review'}</p>
      <p className="text-[11px] text-gray-400 -mt-2">
        {isHe ? 'הביקורת מופיעה בלי שם, רק כ"מיועד" או "מיועדת". אפשר לכתוב ביקורת אחת לכל מקום, וכתיבה חוזרת מעדכנת אותה.' : 'Your review appears without a name, only as a man or a woman. One review per place; writing again updates it.'}
      </p>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500 shrink-0">{isHe ? 'דירוג:' : 'Rating:'}</span>
        <StarInput value={rating} onChange={setRating} size="md" />
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={isHe ? 'איך היה? האם המקום היה נוח, שקט ומתאים לשיחה?' : 'How was it? Was the place comfortable, quiet and good for talking?'}
        rows={3}
        maxLength={500}
        className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-forest-300 focus:border-forest-400"
      />
      {error && <p className="text-xs text-burgundy-500" role="alert">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="self-start px-4 py-2 rounded-lg bg-forest-600 hover:bg-forest-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
      >
        {busy ? (isHe ? 'שולח...' : 'Sending…') : (isHe ? 'שליחת ביקורת' : 'Submit review')}
      </button>
    </form>
  )
}

// ─── Spot Card ────────────────────────────────────────────────────────────────

interface SpotCardProps {
  spot:    DateSpot
  locale?: string
}

/** "City, address", without repeating the city when the address already ends with it. */
function placeLine(city: string, address?: string | null): string {
  if (!address) return city
  const tail = address.split(',').pop()?.trim() ?? ''
  const repeats = tail !== '' && (city.includes(tail) || tail.includes(city))
  return repeats ? address : `${city}, ${address}`
}

export function SpotCard({ spot, locale = 'he' }: SpotCardProps) {
  const isHe = locale === 'he'
  const [expanded,     setExpanded]     = useState(false)
  const [localReviews, setLocalReviews] = useState(spot.reviews)
  const [localRating,  setLocalRating]  = useState(spot.averageRating)
  const [submitted,    setSubmitted]    = useState(false)

  const cat = CATEGORY_LABELS[spot.category]

  // "Kosher" only with the certifying body and the date it was checked; otherwise say to check on site.
  // Places with no food (parks and the like) show nothing about kashrut.
  const serves = spot.category === 'restaurant' || spot.category === 'hotel_lobby'
  const kashrutLine: { text: string; verified: boolean } | null =
    spot.kosher && spot.kashrutBody && spot.kashrutCheckedOn
      ? {
          verified: true,
          text: isHe
            ? `✓ כשר, בהשגחת ${spot.kashrutBody} (נבדק ב-${spot.kashrutCheckedOn.split('-').reverse().join('.')})`
            : `✓ Kosher, supervised by ${spot.kashrutBody} (checked ${spot.kashrutCheckedOn})`,
        }
      : serves && spot.kosher !== false
        ? { verified: false, text: isHe ? 'כשרות: יש לוודא במקום' : 'Kashrut: please check on site' }
        : null

  const recompute = (list: DateSpot['reviews']) => {
    setLocalReviews(list)
    setLocalRating(list.length ? Math.round((list.reduce((sum, r) => sum + r.rating, 0) / list.length) * 10) / 10 : 0)
  }

  const handleSaved = (review: DateSpot['reviews'][number], updated: boolean) => {
    recompute(updated ? localReviews.map((r) => (r.id === review.id ? review : r)) : [review, ...localReviews])
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  // Only an administrator sees the delete button; the server checks it again.
  const [isAdmin, setIsAdmin] = useState(false)
  useEffect(() => { setIsAdmin(getSession()?.role === 'admin') }, [])
  const removeReview = async (id: string) => {
    if (!window.confirm(isHe ? 'למחוק את הביקורת?' : 'Delete this review?')) return
    const { data } = await createClient().auth.getSession()
    const res = await fetch('/api/date-spots/review', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
      body: JSON.stringify({ reviewId: id }),
    })
    if (res.ok) recompute(localReviews.filter((r) => r.id !== id))
  }

  return (
    <article className="bg-white rounded-2xl border border-gray-100
      transition-shadow duration-200 flex flex-col overflow-hidden">

      {/* ── Header band ── */}
      <div className="bg-forest-100 px-5 py-3 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-forest-600 bg-white/70 rounded-md px-2.5 py-0.5">
          {isHe ? cat.he : cat.en}
        </span>{' '}
        {spot.sponsored && (
          <span className="text-[10px] font-bold rounded-md px-2 py-0.5 bg-forest-500 text-white">
            {isHe ? 'שותף' : 'Partner'}
          </span>
        )}
        {spot.kosher === false && (
          <span className="text-[10px] font-bold rounded-full px-2 py-0.5 bg-gray-100 text-gray-500">{isHe ? 'לא כשר' : 'Not kosher'}</span>
        )}
        {spot.priceRange && (
          <span className="text-xs text-gray-500 ms-auto font-mono">{spot.priceRange}</span>
        )}
      </div>

      {' '}
      {/* ── Body ── */}
      <div className="flex flex-col gap-3 px-5 py-4 flex-1">
        <div>
          <h3 className="text-base font-bold text-forest-800 leading-snug">{spot.name}</h3>
          {' '}
          <p className="text-xs text-gray-500 mt-0.5">{placeLine(spot.city, spot.address)}</p>
        </div>

        {' '}
        {kashrutLine && (
          <p className={`text-xs ${kashrutLine.verified ? 'text-green-700 font-semibold' : 'text-gray-500'}`}>{kashrutLine.text}</p>
        )}

        {' '}
        {localReviews.length > 0 && <StarDisplay rating={localRating} reviewCount={localReviews.length} size="sm" />}

        {' '}
        {spot.suitableDates && spot.suitableDates.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-gray-400">{isHe ? 'מתאים ל:' : 'Suits:'}</span>{' '}
            {DATE_STAGES.filter((d) => spot.suitableDates!.includes(d)).map((d) => (
              <span key={d} className="rounded-md bg-forest-50 text-forest-600 border border-forest-100 text-[11px] font-semibold px-2.5 py-0.5">
                {isHe ? DATE_STAGE_LABELS[d].he : DATE_STAGE_LABELS[d].en}
              </span>
            )).flatMap((el, i) => (i === 0 ? [el] : [' ', el]))}
          </div>
        )}

        {' '}
        {/* Vibe — user-generated content, keep in original language */}
        <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{spot.vibe}</p>

        {' '}
        {/* Actions */}
        <div className="flex items-center gap-2 mt-auto pt-2 flex-wrap">
          {spot.googleMapsUrl && isHttpUrl(spot.googleMapsUrl) && (
            <a
              href={spot.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-600 hover:bg-forest-700
                text-white text-xs font-semibold transition-colors duration-150"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
              {isHe ? 'הנחיות לניווט' : 'Get Directions'}
            </a>
          )}
          <a
            href={`https://waze.com/ul?q=${encodeURIComponent(`${spot.name} ${spot.city}`)}&navigate=yes`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg border border-forest-200 text-forest-700 hover:bg-forest-50 text-xs font-semibold transition-colors"
          >
            Waze
          </a>
          {spot.websiteUrl && isHttpUrl(spot.websiteUrl) && (
            <a href={spot.websiteUrl} target="_blank" rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg border border-forest-200 text-forest-700 hover:bg-forest-50 text-xs font-semibold transition-colors">
              {isHe ? 'אתר' : 'Website'}
            </a>
          )}
          {spot.phone && (
            <a href={`tel:${spot.phone.replace(/[^0-9+]/g, '')}`}
              className="px-3 py-1.5 rounded-lg border border-forest-200 text-forest-700 hover:bg-forest-50 text-xs font-semibold transition-colors">
              {isHe ? 'טלפון' : 'Call'}
            </a>
          )}
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200
              text-gray-600 hover:bg-sand text-xs font-medium transition-colors"
          >
            {expanded
              ? (isHe ? 'סגור' : 'Close')
              : isHe
                ? `ביקורות (${localReviews.length})`
                : `Reviews (${localReviews.length})`}
            <svg className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
            </svg>
          </button>
        </div>
      </div>

      {/* ── Expandable reviews panel ── */}
      {expanded && (
        <div className="border-t border-gray-100 px-5 py-4 flex flex-col gap-4 bg-sand/50">

          {/* Existing reviews — keep review text in original language per spec */}
          {localReviews.length > 0 ? (
            <div className="flex flex-col gap-3">
              {localReviews.map((review) => (
                <div key={review.id} className="bg-white rounded-xl border border-gray-100 px-4 py-3 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-forest-700">{review.authorName}</span>
                    <span className="text-[10px] text-gray-400">
                      {review.createdAt}
                      {isAdmin && (
                        <button type="button" onClick={() => removeReview(review.id)} className="ms-2 text-burgundy-500 underline">{isHe ? 'מחיקה' : 'Delete'}</button>
                      )}
                    </span>
                  </div>
                  <StarDisplay rating={review.rating} size="sm" showNumber={false} />
                  <p className="text-xs text-gray-600 leading-relaxed">{review.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-400 text-center py-2">
              {isHe ? 'אין ביקורות עדיין. אם יצאתם לפגישה כאן, אפשר לכתוב את הראשונה.' : 'No reviews yet. If you went on a date here, you can write the first.'}
            </p>
          )}

          {submitted && (
            <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs text-green-700 text-center">
              {isHe ? 'הביקורת נשלחה — תודה!' : 'Review submitted — thank you!'}
            </div>
          )}

          <ReviewForm spotId={spot.id} onSaved={handleSaved} locale={locale} />
        </div>
      )}
    </article>
  )
}
