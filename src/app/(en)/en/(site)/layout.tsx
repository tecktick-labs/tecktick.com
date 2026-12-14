import type { ReactNode } from 'react'
import { SiteShell } from '@/components/SiteShell'
import { setRequestLang } from '@/i18n/server'

export default function SiteLayout({ children }: { children: ReactNode }) {
  setRequestLang('en')
  return <SiteShell>{children}</SiteShell>
}
