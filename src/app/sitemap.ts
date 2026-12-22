import type { MetadataRoute } from 'next'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://bonim-olamot-zoco.vercel.app').replace(/\/$/, '')

// Public pages only (not the personal area, the matchmakers' area, or password reset).
const PAGES = [
  '', '/about', '/contact', '/terms', '/privacy', '/accessibility', '/date-spots', '/smart-match', '/assistant',
  '/donations', '/engagements', '/register/male', '/register/female', '/register/matchmaker', '/login',
]

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  return PAGES.map((p) => ({
    url: `${SITE}/he${p}`,
    lastModified,
    alternates: { languages: { he: `${SITE}/he${p}`, en: `${SITE}/en${p}` } },
  }))
}
