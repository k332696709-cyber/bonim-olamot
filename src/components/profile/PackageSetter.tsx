'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useLockIdentity } from '@/lib/matchmaker/lockContext'
import { PACKAGES, packageLevel } from '@/constants/packages'
import { VipBadge } from '@/components/ui/VipBadge'

/**
 * Administrator only: sets the candidate's package (there is no payment yet). Matchmakers who are not
 * administrators do not see this box.
 */
export function PackageSetter({ profileId, current, locale = 'he' }: { profileId: string; current: unknown; locale?: string }) {
  const { isAdmin } = useLockIdentity()
  const he = locale === 'he'
  const [level, setLevel] = useState<number>(packageLevel(current))
  const [saved, setSaved] = useState<number>(packageLevel(current))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!isAdmin) return null

  const save = async () => {
    setBusy(true)
    setError('')
    try {
      const { data } = await createClient().auth.getSession()
      const res = await fetch('/api/admin/package', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
        body: JSON.stringify({ profileId, level }),
      })
      if (res.ok) {
        setSaved(level)
        // The label shows on the card, the list and in other people's suggestions: reload to show it everywhere.
        window.location.reload()
      } else {
        setError((await res.json().catch(() => ({}))).message ?? (he ? 'השמירה נכשלה.' : 'Saving failed.'))
      }
    } catch {
      setError(he ? 'השמירה נכשלה.' : 'Saving failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 px-6 py-5">
      <h2 className="font-semibold text-navy-500 mb-3 text-base">
        {he ? 'חבילה (מנהל בלבד)' : 'Package (administrator only)'}
        <VipBadge level={saved} he={he} className="ms-3" />
      </h2>
      <div className="flex items-center gap-3 flex-wrap">
        <select
          value={level}
          onChange={(e) => setLevel(Number(e.target.value))}
          className="h-11 rounded-xl border border-navy-200 px-3 text-sm text-navy-800 bg-white"
        >
          {PACKAGES.map((p) => (
            <option key={p.level} value={p.level}>{he ? p.nameHe : p.nameEn}</option>
          ))}
        </select>
        <button
          type="button"
          disabled={busy || level === saved}
          onClick={save}
          className="h-11 px-5 rounded-full bg-navy-800 hover:bg-navy-700 text-white text-sm font-bold disabled:opacity-40"
        >
          {busy ? (he ? 'שומר...' : 'Saving...') : (he ? 'שמירה' : 'Save')}
        </button>
        {error && <span className="text-xs text-red-600" role="alert">{error}</span>}
      </div>
    </div>
  )
}
