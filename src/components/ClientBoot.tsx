'use client'

import { useEffect } from 'react'
import { routePath } from '../lib/routes'

/**
 * Tarayıcıda bir kez çalışan işler:
 * - Analitik ayrı pakette, sayfa açıldıktan sonra yüklenir (src/lib/analytics).
 * - Netlify Identity davet/şifre bağlantıları hangi sayfaya düşerse düşsün panele taşınır.
 */
export function ClientBoot() {
  useEffect(() => {
    void import('../lib/analytics')
    const panel = routePath('panel')
    if (!window.location.pathname.startsWith(panel) &&
      /^#(?:invite_token|access_token|recovery_token)=/.test(window.location.hash)) {
      window.location.replace(`${panel}/${window.location.hash}`)
    }
  }, [])
  return null
}
