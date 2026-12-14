import { getTranslation } from '../i18n/server'
import { Link } from './Link'
import { FeaturedCarousel } from './FeaturedCarousel'
import { Icon } from './Icons'
import { ProductIcon } from './ProductIcon'
import { productPath } from '../lib/routes'
import type { Product } from '../data/site'

/**
 * Öne çıkan işler şeridi. Sayıya göre davranır:
 *  1 iş  -> tek geniş vitrin
 *  2 iş  -> yan yana iki kart
 *  3+    -> aynı boyutta iki kart görünür, sürükleyerek veya oklarla
 *           sonsuz döngü halinde kayar
 */
export function FeaturedRail({ items }: { items: Product[] }) {
  if (items.length === 0) return null
  if (items.length === 1) return <FeaturedWide product={items[0]} />
  if (items.length === 2) {
    return (
      <section className="featured-pair">
        {items.map((product) => (
          <FeaturedCard key={product.id} product={product} />
        ))}
      </section>
    )
  }
  const { t } = getTranslation()
  return (
    <FeaturedCarousel
      cards={items.map((product) => <FeaturedCard key={product.id} product={product} />)}
      prevLabel={t('productsPage.prev')}
      nextLabel={t('productsPage.next')}
    />
  )
}

/** Tek iş kaldığında kullanılan geniş vitrin */
function FeaturedWide({ product }: { product: Product }) {
  const { t } = getTranslation()

  return (
    <section className="featured">
      <div className="featured-visual">
        <ProductIcon product={product} size="large" />
      </div>
      <div className="featured-body">
        <p className="kicker kicker-light">{t('productsPage.featured')}</p>
        <h2>{t(`products.items.${product.key}.name`)}</h2>
        <p className="featured-tagline">
          {t(`products.items.${product.key}.tagline`)}
        </p>
        <p className="featured-text">
          {t(`products.items.${product.key}.description`)}
        </p>
        <ul className="meta-row meta-row-light">
          {product.metaKeys.map((metaKey) => (
            <li key={metaKey}>{t(`products.meta.${metaKey}`)}</li>
          ))}
        </ul>
        <Link className="btn btn-mint" to={productPath(product.id)}>
          {t('productsPage.openFeatured')}
          <Icon name="arrow" className="btn-icon" />
        </Link>
      </div>
    </section>
  )
}

/** İki ve daha fazla işte kullanılan eşit boyutlu kart */
function FeaturedCard({ product }: { product: Product }) {
  const { t } = getTranslation()

  return (
    <article className="featured-card">
      <div className="featured-card-top">
        <ProductIcon product={product} size="large" />
        <span className="featured-flag">{t('productsPage.featured')}</span>
      </div>
      <h2>{t(`products.items.${product.key}.name`)}</h2>
      <p className="featured-tagline">
        {t(`products.items.${product.key}.tagline`)}
      </p>
      <ul className="meta-row meta-row-light">
        {product.metaKeys.slice(0, 3).map((metaKey) => (
          <li key={metaKey}>{t(`products.meta.${metaKey}`)}</li>
        ))}
      </ul>
      <Link className="btn btn-mint btn-sm" to={productPath(product.id)}>
        {t('productsPage.openFeatured')}
        <Icon name="arrow" className="btn-icon" />
      </Link>
    </article>
  )
}
