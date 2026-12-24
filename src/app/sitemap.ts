import type { MetadataRoute } from 'next'
import { SITE_INDEXABLE } from '@/constants/site'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://bonim-olamot-zoco.vercel.app').replace(/\/$/, '')

// Public pages only (not the personal area, the matchmakers' area, or password reset).
const PAGES = [
  '', '/about', '/contact', '/terms', '/privacy', '/accessibility', '/date-spots', '/smart-match', '/assistant',
  '/donations', '/engagements', '/register/male', '/register/female', '/register/matchmaker', '/login',
]

export default function sitemap(): MetadataRoute.Sitemap {
  // Before the launch the sitemap is empty (see constants/site.ts).
  if (!SITE_INDEXABLE) return []
  const lastModified = new Date()
  return PAGES.map((p) => ({
    url: `${SITE}/he${p}`,
    lastModified,
    alternates: { languages: { he: `${SITE}/he${p}`, en: `${SITE}/en${p}` } },
  }))
}
