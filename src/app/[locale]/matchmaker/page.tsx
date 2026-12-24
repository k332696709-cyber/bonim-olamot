'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { FemaleProfile, MaleProfile } from '@/types/registration'
import { ProfilesTable } from '@/components/matchmaker/ProfilesTable'
import { computeStatus, lockRemainingMs } from '@/lib/matchmaker/statusUtils'
import { restoreSession, clearSession, type MatchmakerSession } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/client'
import { mapProfileRow } from '@/lib/supabase/mapProfile'
import { getT } from '@/lib/i18n/translations'
import { AdminLinks } from '@/components/matchmaker/InboxLink'
import { SocialWall } from '@/components/hub/SocialWall'
import { MatchProgressSection } from '@/components/hub/MatchProgressSection'
import { InterestFeed } from '@/components/hub/InterestFeed'
import { EngagementAdmin } from '@/components/hub/EngagementAdmin'
import { MessagesInbox } from '@/components/hub/MessagesInbox'
import { CareReminders } from '@/components/hub/CareReminders'
import { PackageRequests } from '@/components/hub/PackageRequests'
import { PerformanceScorecard } from '@/components/hub/PerformanceScorecard'
import { AdminLeaderboard } from '@/components/hub/AdminLeaderboard'
import type { SocialPost, Announcement, MatchProgress, MatchStage, TaggedProfile, MatchmakerLeaderboardEntry } from '@/types/hub'

type Tab = 'bachurot' | 'bachurim'

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  value: number
  label: string
  color: 'navy' | 'green' | 'red' | 'orange'
}

function StatCard({ value, label, color }: StatCardProps) {
  const colorMap = {
    navy:   { bg: 'bg-forest-50',   border: 'border-forest-200',   text: 'text-forest-700',   val: 'text-forest-600' },
    green:  { bg: 'bg-green-50',  border: 'border-green-200',  text: 'text-green-700',  val: 'text-green-600' },
    red:    { bg: 'bg-red-50',    border: 'border-red-200',    text: 'text-red-700',    val: 'text-red-600' },
    orange: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', val: 'text-orange-600' },
  }
  const c = colorMap[color]
  return (
    <div className={`rounded-2xl border ${c.bg} ${c.border} px-5 py-4 flex items-center gap-4`}>
      <div>
        <p className={`text-2xl font-bold tabular-nums ${c.val}`}>{value}</p>
        <p className={`text-xs font-medium ${c.text} mt-0.5`}>{label}</p>
      </div>
    </div>
  )
}

// ─── Legend item ──────────────────────────────────────────────────────────────

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-gray-500">
      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}88` }} />
      {label}
    </div>
  )
}

// ─── User Badge + Logout ──────────────────────────────────────────────────────

function UserBadge({ session, locale, onLogout }: { session: MatchmakerSession; locale: string; onLogout: () => void }) {
  const isHe = locale === 'he'
  return (
    <div className="flex items-center gap-2.5 bg-forest-50 border border-forest-200 rounded-xl px-3.5 py-2">
      <svg className="w-4 h-4 text-forest-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
      <span className="text-xs text-forest-400 shrink-0">{isHe ? 'מחובר כ:' : 'Signed in as:'}</span>
      <span className="text-xs font-semibold text-forest-700">{session.name}</span>
      {session.role === 'admin' && (
        <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide shrink-0">
          {isHe ? 'מנהל' : 'Admin'}
        </span>
      )}
      <button
        type="button"
        onClick={onLogout}
        className="ms-1 text-xs text-red-400 hover:text-red-600 transition-colors font-medium"
      >
        {isHe ? 'יציאה' : 'Sign out'}
      </button>
    </div>
  )
}

// ─── Section Header ───────────────────────────────────────────────────────────

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-2 mb-1">
      <div>
        <h2 className="text-sm font-bold text-forest-600">{title}</h2>
        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
      </div>
    </div>
  )
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────

export default function MatchmakerPage({ params }: { params: { locale: string } }) {
  const { locale } = params
  const T = getT(locale)
  const d = T.dashboard
  const isHe = locale === 'he'
  const router = useRouter()

  const [tab, setTab] = useState<Tab>('bachurot')
  const [session, setSession] = useState<MatchmakerSession | null>(null)
  const [sessionChecked, setSessionChecked] = useState(false)
  const [announcement, setAnnouncement] = useState<Announcement>({ id: '', text: '', createdBy: '', active: false })
  const [posts, setPosts] = useState<SocialPost[]>([])
  const [matchProgress, setMatchProgress] = useState<MatchProgress[]>([])
  const [femaleProfiles, setFemaleProfiles] = useState<FemaleProfile[]>([])
  const [maleProfiles, setMaleProfiles] = useState<MaleProfile[]>([])
  const [loadingProfiles, setLoadingProfiles] = useState(true)

  useEffect(() => {
    let alive = true
    restoreSession().then((s) => {
      if (!alive) return
      setSession(s)
      setSessionChecked(true)
      if (!s) router.replace(`/${locale}/login`)
    })
    return () => { alive = false }
  }, [locale, router])

  useEffect(() => {
    async function fetchAll() {
      const supabase = createClient()

      // 1. Profiles
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('*, profile_notes(id, content, created_at, matchmakers(first_name, last_name))')
        .order('created_at', { ascending: false })

      const profileMap: Record<string, { firstName: string; lastName: string }> = {}

      if (profilesData) {
        const mapProfile = mapProfileRow as (row: any) => any
        // Profiles with a paid package come first (the sort is stable, so the rest keep their order).
        const byPackage = (a: any, b: any) => (b.package ?? 1) - (a.package ?? 1)
        const females = profilesData.filter(r => r.gender === 'female').map(mapProfile).sort(byPackage)
        const males = profilesData.filter(r => r.gender === 'male').map(mapProfile).sort(byPackage)
        setFemaleProfiles(females)
        setMaleProfiles(males)
        for (const row of profilesData) {
          profileMap[row.id] = { firstName: row.first_name, lastName: row.last_name }
        }
      }
      setLoadingProfiles(false)

      // 2. Social posts
      const { data: postsData } = await supabase
        .from('social_posts')
        .select('*, matchmakers(first_name, last_name, email)')
        .order('created_at', { ascending: false })
        .limit(50)

      if (postsData) {
        const mapped = postsData.map((row: any) => ({
          id: row.id,
          author: row.matchmakers
            ? `${row.matchmakers.first_name} ${row.matchmakers.last_name}`
            : '',
          authorEmail: row.matchmakers?.email ?? '',
          content: row.content,
          taggedProfiles: (row.tagged_profiles as TaggedProfile[]) ?? [],
          createdAt: new Date(row.created_at),
          editedAt: row.edited_at ? new Date(row.edited_at) : null,
          isAnnouncement: row.is_announcement ?? false,
        }))
        const latestAnnouncement = mapped.find(p => p.isAnnouncement)
        if (latestAnnouncement) {
          setAnnouncement({
            id: latestAnnouncement.id,
            text: latestAnnouncement.content,
            createdBy: latestAnnouncement.authorEmail,
            active: true,
          })
        }
        setPosts(mapped.filter(p => !p.isAnnouncement))
      }

      // 3. Matches
      const { data: matchesData } = await supabase
        .from('matches')
        .select('id, female_id, male_id, matchmaker_id, stage, status, updated_at, fee_amount, fee_sent_at, fee_female_ack_at, fee_male_ack_at, fee_paid_at, female_response, male_response, co_matchmaker_id, matchmakers!matches_matchmaker_id_fkey(first_name, last_name, email), co:matchmakers!matches_co_matchmaker_id_fkey(first_name, last_name, email)')
        .order('updated_at', { ascending: false })

      if (matchesData) {
        setMatchProgress(matchesData.map((row: any) => ({
          id: row.id,
          femaleId: row.female_id,
          femaleName: profileMap[row.female_id]
            ? `${profileMap[row.female_id].firstName} ${profileMap[row.female_id].lastName}`
            : '',
          maleId: row.male_id,
          maleName: profileMap[row.male_id]
            ? `${profileMap[row.male_id].firstName} ${profileMap[row.male_id].lastName}`
            : '',
          stage: row.stage as MatchStage,
          status: row.status ?? 'active',
          matchmakerName: row.matchmakers
            ? `${row.matchmakers.first_name} ${row.matchmakers.last_name}`
            : '',
          matchmakerEmail: row.matchmakers?.email ?? '',
          updatedAt: new Date(row.updated_at),
          matchmakerId: row.matchmaker_id ?? null,
          coId: row.co_matchmaker_id ?? null,
          coName: row.co ? `${row.co.first_name} ${row.co.last_name}`.trim() : '',
          coEmail: row.co?.email ?? '',
          feeAmount: row.fee_amount ?? null,
          feeSentAt: row.fee_sent_at ?? null,
          femaleAck: !!row.fee_female_ack_at,
          feePaidAt: row.fee_paid_at ?? null,
          maleAck: !!row.fee_male_ack_at,
          femaleResponse: row.female_response ?? null,
          maleResponse: row.male_response ?? null,
        })))
      }
    }
    fetchAll()
  }, [])

  const isAdmin = session?.role === 'admin'
  const currentEmail = session?.email ?? ''

  const handleLogout = async () => {
    clearSession()
    await createClient().auth.signOut()
    router.push(`/${locale}/login`)
  }

  const handleAnnouncementUpdate = useCallback(async (text: string) => {
    setAnnouncement(prev => ({ ...prev, text, active: text.trim().length > 0 }))
    const supabase = createClient()
    await supabase.from('social_posts').delete().eq('is_announcement', true)
    if (text.trim()) {
      await supabase.from('social_posts').insert({
        author_id: session?.matchmakerId || null,
        content: text.trim(),
        tagged_profiles: [] as any,
        is_announcement: true,
      })
    }
  }, [session?.matchmakerId])

  const handleNewPost = useCallback((post: SocialPost) => {
    setPosts(prev => [post, ...prev])
  }, [])

  const handleStageUpdate = useCallback(async (matchId: string, newStage: MatchStage) => {
    setMatchProgress(prev =>
      prev.map(m => m.id === matchId ? { ...m, stage: newStage, updatedAt: new Date() } : m)
    )
    await createClient()
      .from('matches')
      .update({ stage: newStage, updated_at: new Date().toISOString() })
      .eq('id', matchId)
  }, [])

  // Candidates who are in an active match: they get the green light by themselves.
  const [activeIds, setActiveIds] = useState<Set<string>>(new Set())
  useEffect(() => {
    ;(async () => {
      try {
        const { data } = await createClient().auth.getSession()
        const res = await fetch('/api/matchmaker/active-profiles', { headers: { Authorization: `Bearer ${data.session?.access_token ?? ''}` } })
        if (res.ok) setActiveIds(new Set((await res.json()).ids ?? []))
      } catch { /* the lights then rely on the last offer date alone */ }
    })()
  }, [matchProgress])

  // The proposal comes down and is deleted for good: the server checks that the match is theirs.
  const handleDrop = useCallback(async (matchId: string) => {
    const { data } = await createClient().auth.getSession()
    const res = await fetch('/api/matchmaker/match-status', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
      body: JSON.stringify({ matchId, dropped: true }),
    })
    if (res.ok) {
      setMatchProgress((prev) => prev.filter((m) => m.id !== matchId))
    }
    return res.ok
  }, [])

  // A match was opened or its fee was sent from the tracker: show it without reloading.
  const handleMatchSaved = useCallback((m: any) => {
    // A small change to one match (for example the colleague working on it).
    if (m.patch) {
      setMatchProgress((prev) => prev.map((x) => (x.id === m.id ? { ...x, ...m.patch } : x)))
      return
    }
    const nameOf = (id: string) => {
      const p = [...femaleProfiles, ...maleProfiles].find((x) => x.id === id)
      return p ? `${p.firstName} ${p.lastName}` : ''
    }
    const next: MatchProgress = {
      id: m.id,
      femaleId: m.femaleId,
      femaleName: nameOf(m.femaleId),
      maleId: m.maleId,
      maleName: nameOf(m.maleId),
      stage: m.stage as MatchStage,
      matchmakerName: session?.name || session?.email || '',
      matchmakerEmail: session?.email ?? '',
      updatedAt: new Date(m.updatedAt),
      feeAmount: m.feeAmount,
      feeSentAt: m.feeSentAt,
      femaleAck: m.femaleAck,
      maleAck: m.maleAck,
    }
    setMatchProgress((prev) => (prev.some((x) => x.id === m.id) ? prev.map((x) => (x.id === m.id ? { ...x, ...next, matchmakerName: x.matchmakerName || next.matchmakerName, matchmakerEmail: x.matchmakerEmail || next.matchmakerEmail } : x)) : [next, ...prev]))
  }, [femaleProfiles, maleProfiles, session])

  // A match that exists but is not in the tracker yet (it opened by itself on mutual interest).
  const handleMatchSeen = useCallback((m: any) => {
    const nameOf = (id: string) => {
      const p = [...femaleProfiles, ...maleProfiles].find((x) => x.id === id)
      return p ? `${p.firstName} ${p.lastName}` : ''
    }
    setMatchProgress((prev) => prev.some((x) => x.id === m.id) ? prev : [{
      id: m.id, femaleId: m.femaleId, femaleName: nameOf(m.femaleId), maleId: m.maleId, maleName: nameOf(m.maleId),
      stage: m.stage as MatchStage, matchmakerName: m.matchmakerName ?? '', matchmakerEmail: m.matchmakerEmail ?? '',
      matchmakerId: m.matchmakerId ?? null, updatedAt: new Date(m.updatedAt),
    } as MatchProgress, ...prev])
  }, [femaleProfiles, maleProfiles])

  const handleClaimed = useCallback((matchId: string, patch: any) => {
    setMatchProgress((prev) => prev.map((x) => (x.id === matchId ? { ...x, ...patch } : x)))
  }, [])

  const stats = useMemo(() => {
    const all = [...femaleProfiles, ...maleProfiles]
    const active = all.filter(p => p.lockedAt !== null && lockRemainingMs(p.lockedAt) > 0).length
    const urgent = all.filter(p => computeStatus(p, activeIds.has(p.id)) === 'bright_red').length
    return { totalF: femaleProfiles.length, totalM: maleProfiles.length, active, urgent }
  }, [femaleProfiles, maleProfiles])

  const taggableProfiles = useMemo<TaggedProfile[]>(() => {
    const result: TaggedProfile[] = []
    const len = Math.max(femaleProfiles.length, maleProfiles.length)
    for (let i = 0; i < len; i++) {
      if (i < femaleProfiles.length) {
        const p = femaleProfiles[i]
        result.push({ id: p.id, name: `${p.firstName} ${p.lastName}`, gender: 'female' })
      }
      if (i < maleProfiles.length) {
        const p = maleProfiles[i]
        result.push({ id: p.id, name: `${p.firstName} ${p.lastName}`, gender: 'male' })
      }
    }
    return result
  }, [femaleProfiles, maleProfiles])

  // Real per-matchmaker activity, computed from the posts and matches the matchmakers made.
  const leaderboard = useMemo<MatchmakerLeaderboardEntry[]>(() => {
    const now = Date.now()
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime()
    const map = new Map<string, MatchmakerLeaderboardEntry>()
    const entry = (email: string, name: string) => {
      const key = email || name
      if (!key) return null
      let e = map.get(key)
      if (!e) {
        e = { name: name || email, email, postsCount: 0, statusUpdatesCount: 0, successfulMatchesCount: 0, activeProposalsCount: 0, stalledCount: 0 }
        map.set(key, e)
      }
      return e
    }
    for (const p of posts) {
      if (p.createdAt.getTime() >= monthStart) entry(p.authorEmail, p.author)!.postsCount++
    }
    for (const m of matchProgress) {
      const e = entry(m.matchmakerEmail, m.matchmakerName)
      if (!e) continue
      if (m.stage === 'closing') e.successfulMatchesCount++
      else {
        e.activeProposalsCount++
        if (now - m.updatedAt.getTime() > 7 * 24 * 60 * 60 * 1000) e.stalledCount = (e.stalledCount ?? 0) + 1
      }
      if (m.updatedAt.getTime() >= monthStart) e.statusUpdatesCount++
    }
    if (currentEmail && !map.has(currentEmail)) entry(currentEmail, session?.name ?? currentEmail)
    return Array.from(map.values())
  }, [posts, matchProgress, currentEmail, session?.name])

  const myLeaderboardEntry = useMemo(
    () => leaderboard.find(e => e.email === currentEmail) ?? null,
    [leaderboard, currentEmail]
  )

  const tabLabel = (which: Tab) => which === 'bachurot' ? d.bachurot : d.bachurim
  const tabCount = (which: Tab) => which === 'bachurot' ? stats.totalF : stats.totalM

  if (!sessionChecked) {
    return (
      <div className="min-h-screen bg-sand flex items-center justify-center">
        <p className="text-sm text-gray-400">{isHe ? 'טוען...' : 'Loading...'}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-sand" dir={isHe ? 'rtl' : 'ltr'}>

      {/* ── Page header ── */}
      <header>
        <div className="hero-dark text-white pt-6 pb-20">
          <div className="max-w-7xl mx-auto px-6 py-10">
            <div className="flex items-center gap-2 mb-3 text-sm">
              <Link href={`/${locale}`} className="text-forest-100 hover:text-white transition-colors">
                {d.breadcrumb}
              </Link>
              <span className="text-forest-300">/</span>
              <span className="text-forest-200">{isHe ? 'מרכז תקשורת וביצועים' : 'Communication & Performance Hub'}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
              {isHe ? 'מרכז תקשורת וביצועים' : 'Communication & Performance Hub'}
            </h1>
            <p className="text-forest-100 text-base sm:text-lg mt-3">{d.subtitle}</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 -mt-10 relative">
          <div className="rounded-2xl bg-white px-6 py-5 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              {isAdmin && <AdminLinks locale={locale} />}
              <Link href={`/${locale}/matchmaker/colleagues`} className="inline-flex items-center rounded-lg border border-forest-200 text-forest-700 hover:bg-forest-50 text-base font-bold px-5 h-10 transition-colors shadow-sm">
                {isHe ? 'צוות השדכנים' : 'The matchmakers'}
              </Link>
              <Link href={`/${locale}/matchmaker/pool`} className="inline-flex items-center rounded-lg bg-forest-800 hover:bg-forest-700 text-white text-base font-bold px-5 h-10 transition-colors">
                {isHe ? 'המאגר האישי שלי' : 'My private pool'}
              </Link>
              {session && <UserBadge session={session} locale={locale} onLogout={handleLogout} />}
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <LegendItem color="#22c55e" label={d.legend.green} />
              <LegendItem color="#f97316" label={d.legend.orange} />
              <LegendItem color="#f87171" label={d.legend.lightRed} />
              <LegendItem color="#dc2626" label={d.legend.brightRed} />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-8">

        {/* ── Stats row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard value={stats.totalF} label={d.bachurot}      color="navy"/>
          <StatCard value={stats.totalM} label={d.bachurim}      color="navy"/>
          <StatCard value={stats.active} label={d.activeMatches} color="green"/>
          <StatCard value={stats.urgent} label={d.urgent}        color="red"/>
        </div>

        {/* ── Social Wall + Performance Scorecard ── */}
        <section>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Social Wall (2/3 width on large screens) */}
            <div className="lg:col-span-2 flex flex-col gap-3">
              <SectionHeader
                title={isHe ? 'ערוץ השדכנים' : 'Matchmakers channel'}
                subtitle={isHe ? 'הודעות פנימיות לצוות, עם תיוג מועמדים' : 'Internal team messages, with candidate tags'}
              />
              <SocialWall
                posts={posts}
                currentUserName={session?.name ?? ''}
                currentUserEmail={currentEmail}
                currentMatchmakerId={session?.matchmakerId ?? ''}
                isAdmin={isAdmin}
                onDeletePost={(id) => setPosts(prev => prev.filter(p => p.id !== id))}
                onEditPost={(id, content, editedAt) => setPosts(prev => prev.map(p => (p.id === id ? { ...p, content, editedAt } : p)))}
                locale={locale}
                onNewPost={handleNewPost}
                taggableProfiles={taggableProfiles}
              />
            </div>

            {/* Performance Scorecard (1/3 width) */}
            <div className="flex flex-col gap-3">
              <SectionHeader
                title={isHe ? 'ביצועים אישיים' : 'My Performance'}
                subtitle={isHe ? 'הסטטיסטיקות שלך' : 'Your personal stats'}
              />
              <PerformanceScorecard entry={myLeaderboardEntry} locale={locale} />
            </div>
          </div>
        </section>

        {/* ── Packages candidates asked for (administrator only) ── */}
        <PackageRequests locale={locale} isAdmin={isAdmin} />

        {/* ── VIP profiles that need attention (every two weeks) ── */}
        <CareReminders locale={locale} />

        {/* ── Candidates who wrote back ── */}
        <MessagesInbox locale={locale} />

        {/* ── Interest from candidates ── */}
        <section>
          <InterestFeed locale={locale} onMatch={handleMatchSeen} onClaimed={handleClaimed} busyIds={activeIds} />
        </section>

        {/* ── Engagement announcements ── */}
        <section>
          <EngagementAdmin />
        </section>

        {/* ── Match Progress Tracker ── */}
        <section>
          <MatchProgressSection
            matches={matchProgress}
            isAdmin={isAdmin}
            currentUserEmail={currentEmail}
            locale={locale}
            onStageUpdate={handleStageUpdate}
            onDrop={handleDrop}
            busyIds={activeIds}
            onMatchSaved={handleMatchSaved}
            people={[...femaleProfiles.map((x) => ({ id: x.id, name: `${x.firstName} ${x.lastName}`, gender: 'female' as const })), ...maleProfiles.map((x) => ({ id: x.id, name: `${x.firstName} ${x.lastName}`, gender: 'male' as const }))]}
          />
        </section>

        {/* ── Admin Leaderboard (admin only) ── */}
        {isAdmin && (
          <section>
            <AdminLeaderboard entries={leaderboard} locale={locale} />
          </section>
        )}

        {/* ── Tab bar + Profiles table ── */}
        <section className="flex flex-col gap-4">
          <SectionHeader
            title={isHe ? 'רשימת מועמדים' : 'Candidate List'}
          />
          <div className="flex gap-2">
            {(['bachurot', 'bachurim'] as Tab[]).map(which => (
              <button
                key={which}
                type="button"
                onClick={() => setTab(which)}
                className={`
                  px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all duration-150
                  ${tab === which
                    ? 'bg-forest-600 text-white border-forest-600'
                    : 'bg-white text-forest-500 border-forest-200 hover:bg-forest-50'
                  }
                `}
              >
                {tabLabel(which)}
                <span className={`ms-2 text-xs px-1.5 py-0.5 rounded-full font-bold ${
                  tab === which ? 'bg-white/20 text-white' : 'bg-forest-100 text-forest-600'
                }`}>
                  {tabCount(which)}
                </span>
              </button>
            ))}
          </div>

          {loadingProfiles ? (
            <div className="rounded-2xl border border-gray-200 bg-white py-16 text-center text-gray-400 text-sm">
              {isHe ? 'טוען מועמדים...' : 'Loading profiles...'}
            </div>
          ) : (
            <ProfilesTable
              key={tab}
              profiles={tab === 'bachurot' ? femaleProfiles : maleProfiles}
              gender={tab === 'bachurot' ? 'female' : 'male'}
              locale={locale}
              activeIds={activeIds}
            />
          )}
        </section>

        {/* ── Status guide ── */}
        <section className="bg-white rounded-2xl border border-gray-200 px-6 py-5">
          <h2 className="text-sm font-bold text-forest-600 mb-4">{d.statusGuide}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { color: '#22c55e', bg: 'bg-green-50',  border: 'border-green-200',  text: 'text-green-700',  title: d.statusGuideItems.greenTitle,     desc: d.statusGuideItems.greenDesc },
              { color: '#f97316', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', title: d.statusGuideItems.orangeTitle,    desc: d.statusGuideItems.orangeDesc },
              { color: '#f87171', bg: 'bg-red-50',    border: 'border-red-200',    text: 'text-red-400',    title: d.statusGuideItems.lightRedTitle,  desc: d.statusGuideItems.lightRedDesc },
              { color: '#dc2626', bg: 'bg-red-100',   border: 'border-red-300',    text: 'text-red-700',    title: d.statusGuideItems.brightRedTitle, desc: d.statusGuideItems.brightRedDesc },
            ].map(item => (
              <div key={item.title} className={`rounded-xl border ${item.bg} ${item.border} p-4`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: item.color, boxShadow: `0 0 6px ${item.color}88` }} />
                  <span className={`text-xs font-bold ${item.text}`}>{item.title}</span>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

      </main>
    </div>
  )
}
