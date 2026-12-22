import { pageTitle } from '@/lib/seo'

export const generateMetadata = pageTitle('כניסה', 'Sign in')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
