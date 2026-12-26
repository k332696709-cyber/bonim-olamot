'use client'

import { useEffect, useRef } from 'react'

/*
  The living background of the home hero: soft amber and cream light clouds drifting slowly over the
  deep forest green, plus a few faint dust motes rising like dust in sunlight.

  Pure CSS animation (transform and opacity only, no blur filters, no canvas, no video), so it stays
  light on phones. It starts by itself on load, pauses when the hero is scrolled out of view, and
  stays still when the visitor asked for reduced motion (see globals.css, ".hero-live-bg").
  It holds no text and no links: the hero's own words and buttons sit above it, untouched.
*/

type Cloud = {
  /** "r g b" of the light */
  c: string
  /** peak strength of the light, 0 to 1 */
  a: number
  /** size of the cloud, a CSS length */
  size: string
  /** position of the cloud's top-left corner inside the hero */
  at: { left?: string; right?: string; top?: string; bottom?: string }
  /** how far it drifts sideways and up/down, as a share of its own size */
  dx: string
  dy: string
  /** seconds for ONE way; a full there-and-back cycle is twice this (about 20s for the main cloud) */
  tx: number
  ty: number
  tb: number
  /** negative start offset so the clouds are not all in the same phase when the page opens */
  phase: number
  /** hidden on phones, to keep the page light */
  desktopOnly?: boolean
}

const CLOUDS: Cloud[] = [
  // main amber cloud, upper side: a full cycle takes about 20s
  { c: '232 163 61', a: 0.74, size: 'clamp(340px, 52vw, 760px)', at: { left: '-6%', top: '-14%' }, dx: '55%', dy: '38%', tx: 10, ty: 13.5, tb: 8, phase: 0 },
  // warm cream cloud, lower side
  { c: '243 226 188', a: 0.6, size: 'clamp(320px, 46vw, 700px)', at: { right: '-10%', bottom: '-18%' }, dx: '-48%', dy: '-34%', tx: 12, ty: 11, tb: 9, phase: -5 },
  // second amber, middle, lower strength
  { c: '245 158 11', a: 0.44, size: 'clamp(260px, 36vw, 560px)', at: { left: '34%', top: '32%' }, dx: '60%', dy: '-38%', tx: 15, ty: 12.5, tb: 10, phase: -9 },
  // far amber, top corner, desktop only
  { c: '232 163 61', a: 0.34, size: 'clamp(220px, 30vw, 480px)', at: { right: '2%', top: '-20%' }, dx: '-70%', dy: '45%', tx: 17, ty: 14, tb: 11, phase: -3, desktopOnly: true },
]

type Mote = {
  x: string
  dur: number
  /** negative delay: the mote is already part-way up when the page opens */
  delay: number
  size: number
  o: number
  sway: number
  desktopOnly?: boolean
}

// fixed list (no Math.random) so the server and the browser render the same thing
const MOTES: Mote[] = [
  { x: '8%',  dur: 26, delay: -4,  size: 3, o: 0.42, sway: 24 },
  { x: '19%', dur: 32, delay: -19, size: 2, o: 0.34, sway: -18 },
  { x: '28%', dur: 24, delay: -11, size: 3, o: 0.5,  sway: 30 },
  { x: '41%', dur: 30, delay: -26, size: 2, o: 0.32, sway: -26 },
  { x: '52%', dur: 27, delay: -7,  size: 3, o: 0.44, sway: 16 },
  { x: '64%', dur: 34, delay: -22, size: 2, o: 0.3,  sway: -22 },
  { x: '76%', dur: 25, delay: -14, size: 3, o: 0.46, sway: 28 },
  { x: '88%', dur: 29, delay: -2,  size: 2, o: 0.36, sway: -20 },
  { x: '14%', dur: 31, delay: -28, size: 2, o: 0.3,  sway: 20, desktopOnly: true },
  { x: '34%', dur: 28, delay: -16, size: 4, o: 0.36, sway: -30, desktopOnly: true },
  { x: '47%', dur: 33, delay: -9,  size: 2, o: 0.3,  sway: 22, desktopOnly: true },
  { x: '70%', dur: 26, delay: -24, size: 3, o: 0.4,  sway: -16, desktopOnly: true },
  { x: '82%', dur: 30, delay: -12, size: 2, o: 0.32, sway: 26, desktopOnly: true },
  { x: '94%', dur: 27, delay: -20, size: 3, o: 0.38, sway: -24, desktopOnly: true },
]

export function HeroBackdrop() {
  const root = useRef<HTMLDivElement>(null)

  // Pause every animation while the hero is not on screen (saves battery on phones).
  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => { el.dataset.paused = entry.isIntersecting ? 'false' : 'true' },
      { threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={root} className="hero-live-bg" aria-hidden="true">
      {CLOUDS.map((k, i) => (
        <div
          key={i}
          className={`hero-cloud-x${k.desktopOnly ? ' hidden sm:block' : ''}`}
          style={{
            ...k.at,
            width: k.size,
            height: k.size,
            ['--dx' as string]: k.dx,
            ['--tx' as string]: `${k.tx}s`,
            ['--ph' as string]: `${k.phase}s`,
          }}
        >
          <div
            className="hero-cloud-y"
            style={{ ['--dy' as string]: k.dy, ['--ty' as string]: `${k.ty}s`, ['--ph' as string]: `${k.phase * 0.7}s` }}
          >
            <div
              className="hero-cloud"
              style={{ ['--c' as string]: k.c, ['--a' as string]: k.a, ['--tb' as string]: `${k.tb}s`, ['--ph' as string]: `${k.phase * 0.5}s` }}
            />
          </div>
        </div>
      ))}

      {MOTES.map((m, i) => (
        <span
          key={i}
          className={`hero-mote${m.desktopOnly ? ' hidden sm:block' : ''}`}
          style={{
            left: m.x,
            width: m.size,
            height: m.size,
            ['--dur' as string]: `${m.dur}s`,
            ['--delay' as string]: `${m.delay}s`,
            ['--o' as string]: m.o,
            ['--sway' as string]: `${m.sway}px`,
          }}
        />
      ))}

      {/* soft dark vignette: keeps the words readable whenever amber light drifts behind them */}
      <div className="hero-scrim" />
    </div>
  )
}
