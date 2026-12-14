import { Fragment } from 'react'
import { Link } from './Link'
import { getLang } from '../i18n/server'
import { JsonLd } from '../lib/seo'
import { breadcrumbSchema } from '../lib/schema'

export type Crumb = {
  label: string
  to?: string
}

/**
 * Derin sayfalarda konumu gösterir; son öğe bağlantısızdır.
 * `path` bulunulan sayfanın dilsiz yoludur; BreadcrumbList yapısal verisi
 * bu yolla yayınlanır.
 */
export function Breadcrumbs({ items, path }: { items: Crumb[]; path: string }) {
  return (
    <>
    <JsonLd data={breadcrumbSchema(items, getLang(), path)} />
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <Fragment key={`${item.label}-${index}`}>
              <li>
                {item.to && !isLast ? (
                  <Link to={item.to}>{item.label}</Link>
                ) : (
                  <span aria-current={isLast ? 'page' : undefined}>{item.label}</span>
                )}
              </li>
              {!isLast && (
                <li className="breadcrumb-sep" aria-hidden="true">
                  /
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
    </>
  )
}
