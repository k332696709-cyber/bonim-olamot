import { pageTitle } from '@/lib/seo'

export const generateMetadata = pageTitle('איפוס סיסמה', 'Reset password')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
