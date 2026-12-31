import { Breadcrumbs } from '../components/Breadcrumbs'
import { FeaturedRail } from '../components/FeaturedRail'
import { ProductsBrowser, type ProductRow } from '../components/ProductsBrowser'
import { featuredProducts, products } from '../data/site'
import type { Language } from '../i18n/core'
import { ClientMessages, getTranslation, setRequestLang } from '../i18n/server'
import { productPath, routePath } from '../lib/routes'
import { pageMetadata } from '../lib/seo'

export const productsMetadata = (lang: Language) => {
  const { t } = getTranslation(lang)
  return pageMetadata({ lang, path: routePath('products'), title: t('productsPage.metaTitle'), description: t('productsPage.description') })
}

export function ProductsPage({ lang }: { lang: Language }) {
  setRequestLang(lang)
  const { t } = getTranslation()

  const rows: ProductRow[] = products.map((product) => ({
    product: { id: product.id, icon: product.icon, iconTheme: product.iconTheme, status: product.status },
    to: productPath(product.id),
    name: t(`products.items.${product.key}.name`),
    statusLabel: product.status === 'live' ? t('common.live') : t('common.comingSoon'),
    category: t(`products.items.${product.key}.category`),
    tagline: t(`products.items.${product.key}.tagline`),
    metas: product.metaKeys.map((metaKey) => t(`products.meta.${metaKey}`)),
  }))

  return (
    <div className="page">
      <Breadcrumbs
        items={[
          { label: t('nav.breadcrumbHome'), to: routePath('home') },
          { label: t('nav.products') },
        ]}
        path={routePath('products')}
      />

      <header className="page-head is-compact">
        <h1>{t('productsPage.title')}</h1>
      </header>

      <FeaturedRail items={featuredProducts} />

      <ClientMessages sections={['productsPage.filters', 'productsPage.count_one', 'productsPage.count_other', 'productsPage.emptyTitle', 'productsPage.emptyText', 'productsPage.emptyAction']}>
        <ProductsBrowser rows={rows} />
      </ClientMessages>
    </div>
  )
}
