'use client'

import { useEffect, useState } from 'react'
import { loadCandidate } from '@/lib/auth/candidate'

export type Gender = 'male' | 'female'

let cached: Gender | null | undefined

/**
 * The gender of the signed-in candidate, for texts addressed to them (אתה/את, מעוניין/מעוניינת). It is
 * null until it is known, and for anyone who is not a registered candidate; texts then use the masculine,
 * the usual default.
 */
export function useViewerGender(): Gender | null {
  const [g, setG] = useState<Gender | null>(cached ?? null)
  useEffect(() => {
    if (cached !== undefined) { setG(cached); return }
    let alive = true
    loadCandidate().then((c) => {
      cached = c.gender ?? null
      if (alive) setG(cached)
    })
    return () => { alive = false }
  }, [])
  return g
}

/** Picks the form for a gender: pick('female', 'מעוניין', 'מעוניינת'). Unknown gives the masculine. */
export const pick = (g: Gender | null | undefined, m: string, f: string) => (g === 'female' ? f : m)
