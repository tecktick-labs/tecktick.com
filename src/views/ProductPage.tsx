import { notFound } from 'next/navigation'
import { Icon } from '../components/Icons'
import { Link } from '../components/Link'
import { linkLabelKey } from '../lib/labels'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { absoluteUrl, productPath, routePath, serviceTopicPath } from '../lib/routes'
import { ProductIcon } from '../components/ProductIcon'
import { findProduct, findService, products } from '../data/site'
import type { Language } from '../i18n/core'
import { getTranslation, setRequestLang } from '../i18n/server'
import { ORGANIZATION_ID } from '../lib/schema'
import { JsonLd, pageMetadata } from '../lib/seo'

const CASE_PARTS = ['problem', 'solution', 'result'] as const

export const productParams = () => products.map((product) => ({ productId: product.id }))

export const productMetadata = (lang: Language, id: string) => {
  const product = findProduct(id)
  if (!product) return {}
  const { t } = getTranslation(lang)
  return pageMetadata({
    lang,
    path: productPath(product.id),
    title: t(`products.items.${product.key}.name`),
    description: t(`products.items.${product.key}.description`),
  })
}

export function ProductPage({ lang, productId }: { lang: Language; productId: string }) {
  setRequestLang(lang)
  const { t } = getTranslation()
  const product = findProduct(productId)
  if (!product) notFound()
  const productName = t(`products.items.${product.key}.name`)
  const productSummary = t(`products.items.${product.key}.description`)

  // Vaka çalışması: Tecktick Labs'in yaptığı iş, sorun/çözüm/sonuç özetiyle
  const url = absoluteUrl(productPath(product.id), lang)
  const caseBase = `productPages.items.${product.key}.case`
  const schema = {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      '@id': `${url}#work`,
      name: productName,
      description: productSummary,
      url,
      genre: t(`products.items.${product.key}.category`),
      creator: { '@id': ORGANIZATION_ID },
      inLanguage: lang,
      ...(product.detail?.hasCase && {
        abstract: CASE_PARTS.map((part) => t(`${caseBase}.${part}`)).join(' '),
      }),
      ...(product.links.length > 0 && { sameAs: product.links.map((link) => link.url) }),
  }

  const base = `productPages.items.${product.key}`
  const detail = product.detail ?? {}
  // Önce aynı hizmetteki işler, sonra diğerleri
  const related = products
    .filter((item) => item.id !== product.id)
    .map((item) => ({ item, shared: item.services.filter((id) => product.services.includes(id)).length }))
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 4)
    .map(({ item }) => item)

  return (
    <article className="product-page">
      <JsonLd data={schema} />
      <Breadcrumbs
        items={[
          { label: t('nav.breadcrumbHome'), to: routePath('home') },
          { label: t('nav.products'), to: routePath('products') },
          { label: productName },
        ]}
        path={productPath(product.id)}
      />

      <header className="product-hero">
        <Link className="back-link" to={routePath('products')}>
          <Icon name="arrowLeft" className="btn-icon" />
          {t('productPages.back')}
        </Link>

        <div className="product-hero-main">
          <ProductIcon product={product} size="large" />
          <div className="product-hero-text">
            <div className="product-hero-top">
              <p className="kicker">{t(`products.items.${product.key}.category`)}</p>
              <span className={`badge badge-${product.status}`}>
                {product.status === 'live'
                  ? t('common.live')
                  : t('common.comingSoon')}
              </span>
            </div>
            <h1>{t(`products.items.${product.key}.name`)}</h1>
            <p className="product-hero-tagline">
              {t(`products.items.${product.key}.tagline`)}
            </p>
          </div>
        </div>

        <div className="product-hero-foot">
          <ul className="meta-row">
            {product.metaKeys.map((metaKey) => (
              <li key={metaKey}>{t(`products.meta.${metaKey}`)}</li>
            ))}
          </ul>
          {product.links.length > 0 && (
            <div className="product-hero-links">
              {product.links.map((link) => (
                <a
                  className="btn btn-dark btn-sm"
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
          )}
        </div>
      </header>

      {product.webShot && (
        <div className="browser-frame product-web-shot">
          <span className="browser-bar" aria-hidden="true"><i /><i /><i /></span>
          <img src={product.webShot} width={1200} height={750} alt={t('productPages.webShotAlt', { name: productName })} />
        </div>
      )}

      <section className="product-section">
        <h2 className="section-label">{t('productPages.overviewTitle')}</h2>
        <div className="product-overview">
          <p>{t(`${base}.overview.p1`)}</p>
          <p>{t(`${base}.overview.p2`)}</p>
        </div>
      </section>

      {detail.hasCase && (
        <section className="product-section">
          <h2 className="section-label">{t('productPages.caseTitle')}</h2>
          <div className="case-grid">
            {CASE_PARTS.map((part, index) => (
              <article className={`case-card case-${part}`} key={part}>
                <span className="case-step">{String(index + 1).padStart(2, '0')}</span>
                <h3>{t(`productPages.caseLabels.${part}`)}</h3>
                <p>{t(`${base}.case.${part}`)}</p>
              </article>
            ))}
          </div>
          <ul className="case-services">
            {product.services.map((id) => {
              const service = findService(id)
              return service ? (
                <li key={id}>
                  <Link to={serviceTopicPath(service.slug)}>
                    {t(`services.items.${id}.title`)}
                    <Icon name="arrow" className="btn-icon" />
                  </Link>
                </li>
              ) : null
            })}
          </ul>
        </section>
      )}

      {detail.statKeys && (
        <div className="product-stats">
          {detail.statKeys.map((key) => (
            <div className="stat" key={key}>
              <strong>{t(`${base}.stats.${key}.value`)}</strong>
              <span>{t(`${base}.stats.${key}.label`)}</span>
            </div>
          ))}
        </div>
      )}

      {product.screenshots && product.screenshots.length > 0 && (
        <section className="product-section">
          <h2 className="section-label">{t('productPages.screenshotsTitle')}</h2>
          <div className="shot-rail">
            {product.screenshots.map((shot, index) => (
              <img
                key={shot}
                className="shot"
                src={shot}
                alt={`${productName} ${index + 1}`}
                loading="lazy"
              />
            ))}
          </div>
        </section>
      )}

      {product.scenes && (
        <section className="product-section">
          <h2 className="section-label">{t('productPages.scenesTitle')}</h2>
          <div className="scene-grid">
            {product.scenes.map((scene, index) => (
              <img key={scene} src={scene} width={1200} height={675} alt={`${productName} ${index + 1}`} loading="lazy" />
            ))}
          </div>
        </section>
      )}

      {detail.platforms && (
        <section className="product-section">
          <h2 className="section-label">{t('productPages.platformsTitle')}</h2>
          <div className="platform-grid">
            {detail.platforms.map((platform) => (
              <article className="platform-card" key={platform.key}>
                <span className="platform-icon">
                  <Icon name={platform.icon} />
                </span>
                <div className="platform-body">
                  <h3>{t(`${base}.platforms.${platform.key}.title`)}</h3>
                  <p>{t(`${base}.platforms.${platform.key}.text`)}</p>
                </div>
                {platform.url && (
                  <a
                    className="platform-link"
                    href={platform.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t(`${base}.platforms.${platform.key}.title`)}
                  >
                    <Icon name="arrow" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {detail.featureKeys && (
        <section className="product-section">
          <h2 className="section-label">{t('productPages.featuresTitle')}</h2>
          <ul className="feature-grid">
            {detail.featureKeys.map((key) => (
              <li className="feature" key={key}>
                <Icon name="check" className="feature-check" />
                <span>
                  <strong>{t(`${base}.features.${key}.title`)}</strong>
                  <span>{t(`${base}.features.${key}.text`)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {detail.highlightKeys && (
        <section className="product-section">
          <h2 className="section-label">{t('productPages.highlightsTitle')}</h2>
          <div className="highlight-grid">
            {detail.highlightKeys.map((key) => (
              <article className="highlight-card" key={key}>
                <h3>{t(`${base}.highlights.${key}.title`)}</h3>
                <p>{t(`${base}.highlights.${key}.description`)}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {detail.journeyKeys && (
        <section className="product-section">
          <h2 className="section-label">{t('productPages.journeyTitle')}</h2>
          <ol className="journey">
            {detail.journeyKeys.map((key, index) => (
              <li key={key}>
                <span className="journey-step">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="journey-title">
                  {t(`${base}.journey.${key}`)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {(detail.hasTech || detail.hasStatus) && (
        <div className="product-notes">
          {detail.hasTech && (
            <section className="note-card">
              <h2 className="section-label">{t('productPages.techTitle')}</h2>
              <p>{t(`${base}.tech.text`)}</p>
            </section>
          )}
          {detail.hasStatus && (
            <section className="note-card note-card-dark">
              <h2 className="section-label">{t('productPages.statusTitle')}</h2>
              <p>{t(`${base}.status.text`)}</p>
            </section>
          )}
        </div>
      )}

      {related.length > 0 && (
        <section className="product-section">
          <h2 className="section-label">{t('productPages.relatedTitle')}</h2>
          <div className="related-grid">
            {related.map((item) => (
              <Link
                className="related-card"
                key={item.id}
                to={productPath(item.id)}
              >
                <ProductIcon product={item} />
                <span className="related-text">
                  <strong>{t(`products.items.${item.key}.name`)}</strong>
                  <span>{t(`products.items.${item.key}.category`)}</span>
                </span>
                <Icon name="arrow" className="btn-icon" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="product-cta">
        <div>
          <h2>{t('productPages.ctaTitle')}</h2>
          <p>{t('productPages.ctaText')}</p>
        </div>
        <Link className="btn btn-dark" to={routePath('contact')}>
          {t('productPages.ctaButton')}
          <Icon name="arrow" className="btn-icon" />
        </Link>
      </section>
    </article>
  )
}
