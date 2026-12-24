'use client'

import { useEffect, useState } from 'react'
import { prefersReducedMotion, useInView } from './useInView'

const SLIDE = 'transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'

/**
 * The red strip under the hero: one big word at a time. The word on screen slides up and out while the next one
 * rises into its place. The big letters use their own serif (see --font-band in the layout).
 * For people who asked their device to reduce motion, the words stand still, side by side.
 */
export function WordBand({ words }: { words: string[] }) {
  const [active, setActive] = useState(0)
  const [still, setStill] = useState(false)
  const { ref, inView } = useInView<HTMLDivElement>(0.4)

  useEffect(() => {
    setStill(prefersReducedMotion())
  }, [])

  useEffect(() => {
    if (!inView || still || words.length < 3) return
    const tick = setInterval(() => setActive((i) => (i + 1) % words.length), 2400)
    return () => clearInterval(tick)
  }, [inView, still, words.length])

  const band = '[font-family:var(--font-band),var(--font-display),serif] font-black'

  if (still) {
    return (
      <div ref={ref} className="bg-burgundy-500 text-white py-6 sm:py-8 select-none overflow-hidden" aria-hidden="true">
        <div className={`max-w-5xl mx-auto px-4 flex flex-wrap items-center justify-center gap-x-10 gap-y-2 text-3xl sm:text-5xl ${band}`}>
          {words.map((w) => <span key={w}>{w}</span>)}
        </div>
      </div>
    )
  }

  const previous = (active - 1 + words.length) % words.length

  return (
    <div ref={ref} className="bg-burgundy-500 text-white py-5 sm:py-8 select-none overflow-hidden" aria-hidden="true">
      <div className={`relative max-w-5xl mx-auto px-4 h-[1.35em] overflow-hidden text-center text-5xl max-[340px]:text-4xl sm:text-7xl leading-[1.35] ${band}`}>
        {words.map((w, i) => {
          const state = i === active ? 'on' : i === previous ? 'out' : 'wait'
          return (
            <span
              key={w}
              className={`absolute inset-x-0 top-0 ${SLIDE} ${
                state === 'on' ? 'translate-y-0 opacity-100' : state === 'out' ? '-translate-y-full opacity-0' : 'translate-y-full opacity-0'
              }`}
            >
              {w}
            </span>
          )
        })}
      </div>
    </div>
  )
}
