import { notFound } from 'next/navigation'

// Any address under /he or /en that no page matches ends up here, so the visitor gets the site's own
// "page not found" screen (app/[locale]/not-found.tsx) inside the normal layout instead of a bare error.
export default function CatchAll() {
  notFound()
}
