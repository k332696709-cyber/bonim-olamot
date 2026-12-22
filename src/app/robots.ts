import type { MetadataRoute } from 'next'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://bonim-olamot-zoco.vercel.app').replace(/\/$/, '')

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/he/personal', '/en/personal', '/he/matchmaker', '/en/matchmaker', '/he/reset-password', '/en/reset-password'] }],
    sitemap: `${SITE}/sitemap.xml`,
  }
}
