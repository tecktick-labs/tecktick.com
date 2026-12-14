'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { stripLanguagePath } from '../lib/routes'

/** Verilen sayfada içeriği gizler (ör. iletişim sayfasında alt bilgi çağrısı) */
export function HideOnPath({ path, children }: { path: string; children: ReactNode }) {
  const current = stripLanguagePath(usePathname() ?? '/').replace(/(.)\/$/, '$1')
  return current === path ? null : children
}
