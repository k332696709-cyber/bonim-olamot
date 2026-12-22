import type { Metadata } from 'next'

/**
 * A title (and description) of its own for a page, in the visitor's language, so every page has a unique
 * tab title: `export const generateMetadata = pageTitle('אודות', 'About', 'תיאור', 'Description')`.
 */
export function pageTitle(he: string, en: string, descHe?: string, descEn?: string) {
  return ({ params }: { params: { locale: string } }): Metadata => {
    const isHe = params.locale === 'he'
    const desc = isHe ? descHe : descEn
    return { title: `${isHe ? he : en} – ${isHe ? 'בונים עולמות' : 'Bonim Olamot'}`, ...(desc ? { description: desc } : {}) }
  }
}
