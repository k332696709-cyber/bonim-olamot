import type { MetadataRoute } from 'next'
import { SITE_INDEXABLE } from '@/constants/site'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://bonim-olamot-zoco.vercel.app').replace(/\/$/, '')

export default function robots(): MetadataRoute.Robots {
  // Before the launch no search engine may crawl anything (see constants/site.ts).
  if (!SITE_INDEXABLE) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/he/personal', '/en/personal', '/he/matchmaker', '/en/matchmaker', '/he/reset-password', '/en/reset-password'] }],
    sitemap: `${SITE}/sitemap.xml`,
  }
}
