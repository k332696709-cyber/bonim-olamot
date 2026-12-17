'use client'

import { useRouter } from 'next/navigation'
import { BotChat } from '@/components/home/BotChat'

/** The smart assistant on a page of its own. The close button leads back to the home page. */
export function AssistantFullPage({ locale }: { locale: string }) {
  const router = useRouter()
  return <BotChat locale={locale} fullPage onClose={() => router.push(`/${locale}`)} />
}
