import { pageTitle } from '@/lib/seo'
import { CandidateArea } from '@/components/personal/CandidateArea'

export const generateMetadata = pageTitle("האזור האישי", "Personal area")

export default function PersonalPage({
  params: { locale },
}: {
  params: { locale: string }
}) {
  return <CandidateArea locale={locale} />
}
