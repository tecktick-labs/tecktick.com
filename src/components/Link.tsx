'use client'

import NextLink from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentProps, ReactNode } from 'react'
import { useLang } from '../i18n/client'
import { localizedPath, stripLanguagePath } from '../lib/routes'

type LinkProps = Omit<ComponentProps<typeof NextLink>, 'href'> & {
  /** Dilsiz yol: /products, /products/anlik-eleman. Dil öneki burada eklenir. */
  to: string
}

/**
 * Site içi bağlantı. Yol elle yazılmaz: routePath('products') veya
 * productPath(id) verilir; İngilizce sayfalarda /en/ öneki kendiliğinden gelir.
 */
export function Link({ to, ...rest }: LinkProps) {
  const lang = useLang()
  return <NextLink href={localizedPath(to, lang)} {...rest} />
}

type NavLinkProps = Omit<LinkProps, 'className' | 'children'> & {
  /** Yalnızca tam eşleşmede etkin (ana sayfa) */
  end?: boolean
  className: (state: { isActive: boolean }) => string
  children: ReactNode
}

/** Menü bağlantısı: bulunulan sayfa vurgulanır */
export function NavLink({ to, end, className, ...rest }: NavLinkProps) {
  const pathname = stripLanguagePath(usePathname() ?? '/').replace(/(.)\/$/, '$1')
  const isActive = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`)
  return <Link to={to} className={className({ isActive })} aria-current={isActive ? 'page' : undefined} {...rest} />
}
