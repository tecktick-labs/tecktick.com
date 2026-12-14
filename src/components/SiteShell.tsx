import type { ReactNode } from 'react'
import { SiteHeader } from './SiteHeader'
import { Footer } from './Footer'
import { WhatsAppButton } from './WhatsAppButton'
import { CookieConsent } from './CookieConsent'

/** Sitenin ortak iskeleti: üst bar, içerik, alt bilgi, WhatsApp ve çerez kartı */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <SiteHeader />
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
      <CookieConsent />
    </div>
  )
}
