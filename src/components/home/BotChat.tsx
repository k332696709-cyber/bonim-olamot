'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import type { BotAction } from '@/lib/bot/botRules'

interface Msg {
  role: 'bot' | 'user'
  text?: string
  /** A "sent form" card instead of plain text. */
  action?: Exclude<BotAction, null>
}

const LIMIT = 400

/**
 * Real chatbot for the home hero. Answers automatically (the site's AI model when configured,
 * prepared answers otherwise; tips and advice are pointed to the personal-area assistant) and sends the registration form for men / women / matchmakers.
 */
export function BotChat({ locale, onClose, fullPage = false }: { locale: string; onClose?: () => void; fullPage?: boolean }) {
  const he = locale === 'he'
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [typing, setTyping] = useState(true)
  const boxRef = useRef<HTMLDivElement>(null)

  const greeting = he
    ? 'שלום! אני העוזר של בונים עולמות. אפשר לשאול אותי על התהליך, הפרטיות, החבילות ומקומות לדייט, ואפשר לשלוח לך ישר את טופס ההרשמה. איזה טופס לשלוח, למיועד או למיועדת?'
    : 'Hello! I’m the Bonim Olamot assistant. Ask me about the process, privacy, the packages and date places, and I can send you the registration form right here. Who is looking for a match?'

  const chips = he
    ? ['אני מיועד', 'אני מיועדת', 'איך זה עובד?', 'מה לגבי פרטיות?', 'אני שדכנית']
    : ['I’m a man', 'I’m a woman', 'How does it work?', 'What about privacy?', 'I’m a matchmaker']

  // Greeting types in once, then the bot waits for the user.
  useEffect(() => {
    const t = setTimeout(() => {
      setTyping(false)
      setMsgs([{ role: 'bot', text: greeting }])
    }, 900)
    return () => clearTimeout(t)
  }, [greeting])

  useEffect(() => {
    const el = boxRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [msgs, typing])

  const send = async (raw: string) => {
    const text = raw.trim().slice(0, LIMIT)
    if (!text || busy) return
    setInput('')
    setBusy(true)
    const history = msgs.filter((m) => m.text).map((m) => ({ role: m.role, text: m.text as string }))
    setMsgs((m) => [...m, { role: 'user', text }])
    setTyping(true)
    try {
      const res = await fetch('/api/ai/bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, locale: he ? 'he' : 'en', history }),
      })
      if (res.status === 429) throw new Error('rate')
      const data = await res.json()
      if (!res.ok) throw new Error('bad')
      await new Promise((r) => setTimeout(r, 450)) // let the typing dots show
      const next: Msg[] = [{ role: 'bot', text: data.reply }]
      if (data.action) next.push({ role: 'bot', action: data.action })
      setMsgs((m) => [...m, ...next])
    } catch (e) {
      const rate = e instanceof Error && e.message === 'rate'
      setMsgs((m) => [
        ...m,
        {
          role: 'bot',
          text: rate
            ? he ? 'אנחנו מקבלים הרבה הודעות. נסו שוב בעוד דקה.' : 'We’re getting a lot of messages. Please try again in a minute.'
            : he ? 'משהו השתבש. נסו שוב בעוד רגע.' : 'Something went wrong. Please try again in a moment.',
        },
      ])
    } finally {
      setTyping(false)
      setBusy(false)
    }
  }

  const card = (a: Exclude<BotAction, null>) => {
    const map = {
      form_male:       { href: `/${locale}/register/male`,       title: he ? 'טופס הרשמה – מיועדים' : 'Registration form – men',       cta: he ? 'למילוי הטופס' : 'Open the form' },
      form_female:     { href: `/${locale}/register/female`,     title: he ? 'טופס הרשמה – מיועדות' : 'Registration form – women',     cta: he ? 'למילוי הטופס' : 'Open the form' },
      form_matchmaker: { href: `/${locale}/register/matchmaker`, title: he ? 'הרשמת שדכנים' : 'Matchmaker registration',              cta: he ? 'למילוי הטופס' : 'Open the form' },
      personal:        { href: `/${locale}/personal`,        title: he ? 'העוזר החכם באזור האישי' : 'The smart assistant in the personal area', cta: he ? 'לאזור האישי' : 'Go to the personal area' },
      date_spots:      { href: `/${locale}/date-spots`,      title: he ? 'מקומות לדייט' : 'Date places',                                cta: he ? 'לחיפוש מקומות' : 'Search places' },
      contact:         { href: `/${locale}/contact`,             title: he ? 'יצירת קשר' : 'Contact us',                              cta: he ? 'לעמוד צור קשר' : 'Go to Contact' },
    }[a]
    return (
      <div className="flex items-center gap-3">
        <span className="w-11 h-11 rounded-xl bg-forest-500 flex items-center justify-center text-[10px] font-bold shrink-0">
          {a.startsWith('form_') ? 'FORM' : ''}
        </span>
        <div className="leading-tight flex-1 min-w-0">
          <p className="font-semibold truncate">{map.title}</p>
          <Link href={map.href} className="inline-block mt-1.5 rounded-md bg-white text-forest-800 text-xs font-bold px-4 py-1.5 hover:bg-forest-50 transition-colors">
            {map.cta} {he ? '←' : '→'}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative w-full mx-auto ${fullPage ? 'max-w-3xl' : 'max-w-sm'}`}>
      <div className="rounded-3xl bg-sand text-forest-800 overflow-hidden">
        <div className="bg-forest-700 text-white px-5 py-4 flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-forest-500 flex items-center justify-center font-bold text-sm">
            {he ? 'בע' : 'BO'}
          </span>
          <div className="leading-tight flex-1">
            <p className="font-bold text-sm">{he ? 'העוזר של בונים עולמות' : 'Bonim Olamot assistant'}</p>
            <p className="text-xs text-forest-200 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
              {typing ? (he ? 'מקליד...' : 'typing…') : he ? 'מחובר' : 'online now'}
            </p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={he ? 'סגירת העוזר' : 'Close assistant'}
              className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          )}
        </div>

        <div
          ref={boxRef}
          className={`px-4 py-5 flex flex-col gap-3 overflow-y-auto ${
            fullPage ? 'text-base h-[calc(100dvh-20rem)] min-h-[280px]' : 'text-sm h-[300px] sm:h-[340px]'
          }`}
          aria-live="polite"
        >
          {msgs.map((m, i) =>
            m.action ? (
              <div key={i} className="self-start max-w-[92%] rounded-2xl rounded-ss-sm bg-forest-800 text-white px-3 py-3">
                {card(m.action)}
              </div>
            ) : m.role === 'user' ? (
              <div key={i} className="self-end max-w-[85%] rounded-2xl rounded-se-sm bg-forest-500 text-white px-4 py-2.5 break-words">
                {m.text}
              </div>
            ) : (
              <div key={i} className="self-start max-w-[88%] rounded-2xl rounded-ss-sm bg-white px-4 py-2.5">
                {m.text}
              </div>
            ),
          )}
          {typing && (
            <div className="self-start rounded-2xl rounded-ss-sm bg-white px-4 py-3 flex gap-1" aria-label={he ? 'מקליד' : 'typing'}>
              {[0, 150, 300].map((d) => (
                <span key={d} className="w-1.5 h-1.5 rounded-full bg-forest-300 animate-bounce" style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          )}
        </div>

        <div className="px-4 pb-2 flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <button
              key={c}
              onClick={() => send(c)}
              disabled={busy}
              className="rounded-md border border-forest-200 bg-white px-3 py-1.5 text-xs text-forest-700 hover:bg-forest-50 disabled:opacity-50 transition-colors"
            >
              {c}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(input) }} className="p-3 pt-1.5 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={LIMIT}
            placeholder={he ? 'כתבו הודעה...' : 'Type a message…'}
            aria-label={he ? 'הודעה לעוזר' : 'Message to the assistant'}
            className="flex-1 min-w-0 h-11 rounded-full bg-white border border-forest-100 px-4 text-sm text-forest-800
              placeholder:text-forest-300 focus:outline-none focus:ring-2 focus:ring-forest-400"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="h-11 px-5 rounded-lg bg-forest-500 hover:bg-forest-600 text-white font-bold text-base disabled:opacity-50 transition-colors"
          >
            {he ? 'שליחה' : 'Send'}
          </button>
        </form>
        <p className="px-4 pb-3 text-[11px] text-forest-400">{he ? 'העוזר מבוסס בינה מלאכותית, וייתכנו טעויות.' : 'The assistant is AI-based and may make mistakes.'}</p>
      </div>
    </div>
  )
}
