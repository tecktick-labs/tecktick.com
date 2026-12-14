'use client'

import { useEffect, useState } from 'react'
import { Icon } from './Icons'
import { Link } from './Link'
import { ProductIcon } from './ProductIcon'
import { useTranslation } from '../i18n/client'
import { filterProducts, productFilters, type Product } from '../data/site'

export type ProductRow = {
  product: Pick<Product, 'id' | 'icon' | 'iconTheme' | 'status'>
  to: string
  name: string
  statusLabel: string
  category: string
  tagline: string
  metas: string[]
}

const FILTER_PARAM = 'filter'

/**
 * Ürünler sayfasındaki filtreli liste. Seçim adres satırında tutulur
 * (/products?filter=mobile), böylece filtrelenmiş görünüm paylaşılabilir.
 * Ön render tüm işleri basar; adresteki filtre tarayıcıda uygulanır.
 */
export function ProductsBrowser({ rows }: { rows: ProductRow[] }) {
  const { t } = useTranslation()
  const [active, setActive] = useState('all')

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get(FILTER_PARAM)
    if (requested && productFilters.some((filter) => filter.key === requested)) setActive(requested)
  }, [])

  const ids = new Set(filterProducts(active).map((product) => product.id))
  const listed = rows.filter((row) => ids.has(row.product.id))

  const setFilter = (key: string) => {
    setActive(key)
    const url = new URL(window.location.href)
    if (key === 'all') url.searchParams.delete(FILTER_PARAM)
    else url.searchParams.set(FILTER_PARAM, key)
    window.history.replaceState(window.history.state, '', url)
  }

  return (
    <section className="page-section">
      <div className="filter-bar">
        <div className="filter-chips" role="group">
          {productFilters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className={`chip${active === filter.key ? ' is-active' : ''}`}
              aria-pressed={active === filter.key}
              onClick={() => setFilter(filter.key)}
            >
              {t(`productsPage.filters.${filter.key}`)}
            </button>
          ))}
        </div>
        <p className="filter-count">
          {t('productsPage.count', { count: listed.length })}
        </p>
      </div>

      {listed.length === 0 ? (
        <div className="empty-state">
          <h2>{t('productsPage.emptyTitle')}</h2>
          <p>{t('productsPage.emptyText')}</p>
          <button type="button" className="btn btn-dark" onClick={() => setFilter('all')}>
            {t('productsPage.emptyAction')}
            <Icon name="arrow" className="btn-icon" />
          </button>
        </div>
      ) : (
        <ul className="work-list">
          {listed.map((row) => (
            <li key={row.product.id}>
              <Link className="work-row" to={row.to}>
                <ProductIcon product={row.product} />
                <span className="work-main">
                  <span className="work-title">
                    {row.name}
                    <span className={`badge badge-${row.product.status}`}>{row.statusLabel}</span>
                  </span>
                  <span className="work-category">{row.category}</span>
                </span>
                <span className="work-tagline">{row.tagline}</span>
                <span className="work-meta">
                  {row.metas.slice(0, 2).map((meta) => (
                    <span key={meta}>{meta}</span>
                  ))}
                </span>
                <Icon name="arrow" className="btn-icon" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
