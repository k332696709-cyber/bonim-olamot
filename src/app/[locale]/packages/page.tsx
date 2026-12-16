import { redirect } from 'next/navigation'

// The packages are chosen as part of registering (and seen in the personal area), not on a page of their own.
// An old link to this address leads to the personal area, which sends visitors who are not signed in on.
export default function PackagesPage({ params: { locale } }: { params: { locale: string } }) {
  redirect(`/${locale}/personal`)
}
