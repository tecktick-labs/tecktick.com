import { getTranslation } from '../i18n/server'
import { Link } from './Link'
import { Icon } from './Icons'
import { linkLabelKey } from '../lib/labels'
import { ProductIcon } from './ProductIcon'
import { SectionMore } from './SectionMore'
import { homeGame, homeProducts } from '../data/site'
import { productPath, routePath } from '../lib/routes'

export function Products() {
  const { t } = getTranslation()

  return (
    <section className="section products" id="products">
      <div className="section-title">
        <p className="kicker">{t('products.kicker')}</p>
        <h2>{t('products.title')}</h2>
      </div>

      <div className="product-grid">
        {homeProducts.map((product) => (
          <article className={`product-card tone-${product.tone}`} key={product.id}>
            {product.phoneShots && (
              <Link className="product-shots" to={productPath(product.id)} aria-label={t(`products.items.${product.key}.name`)}>
                {product.phoneShots.map((shot) => (
                  <img className="phone-shot" key={shot} src={shot} width={480} height={1030} alt="" loading="lazy" />
                ))}
              </Link>
            )}
            <div className="product-top">
              <ProductIcon product={product} />
              <span className={`badge badge-${product.status}`}>
                {product.status === 'live'
                  ? t('common.live')
                  : t('common.comingSoon')}
              </span>
            </div>

            <div className="product-body">
              <p className="product-category">
                {t(`products.items.${product.key}.category`)}
              </p>
              <h3>
                <Link to={productPath(product.id)}>
                  {t(`products.items.${product.key}.name`)}
                </Link>
              </h3>
              <p className="product-tagline">
                {t(`products.items.${product.key}.tagline`)}
              </p>
              <p className="product-description">
                {t(`products.items.${product.key}.description`)}
              </p>
            </div>

            <ul className="meta-row">
              {product.metaKeys.map((metaKey) => (
                <li key={metaKey}>{t(`products.meta.${metaKey}`)}</li>
              ))}
            </ul>

            <div className="product-links">
              <Link className="text-link" to={productPath(product.id)}>
                {t('common.viewDetails')}
                <Icon name="arrow" className="btn-icon" />
              </Link>
              {product.links.map((link) => (
                <a
                  className="text-link is-quiet"
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t(linkLabelKey[link.kind])}
                  <Icon name="arrow" className="btn-icon" />
                </a>
              ))}
            </div>
          </article>
        ))}
      </div>

      {homeGame && (
        <article className="game-banner">
          <div className="game-banner-body">
            {homeGame.wordLogo && <img className="game-banner-logo" src={homeGame.wordLogo} width={480} height={288} alt="" loading="lazy" />}
            <span className={`badge badge-${homeGame.status}`}>{t('common.inDevelopment')}</span>
            <h3>{t(`products.items.${homeGame.key}.name`)}</h3>
            <p className="game-banner-tagline">{t(`products.items.${homeGame.key}.tagline`)}</p>
            <p>{t(`products.items.${homeGame.key}.description`)}</p>
            <Link className="btn btn-mint btn-sm" to={productPath(homeGame.id)}>
              {t('productsPage.openFeatured')}
              <Icon name="arrow" className="btn-icon" />
            </Link>
          </div>
          <div className="game-banner-visual">
            {homeGame.scenes && <img className="game-banner-scene" src={homeGame.scenes[0]} width={1200} height={675} alt="" loading="lazy" />}
          </div>
        </article>
      )}

      <SectionMore to={routePath('products')} />
    </section>
  )
}
