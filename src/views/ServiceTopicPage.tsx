import { notFound } from 'next/navigation'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Icon } from '../components/Icons'
import { Link } from '../components/Link'
import { ProductIcon } from '../components/ProductIcon'
import { findServiceBySlug, productsForService, services } from '../data/site'
import type { Language } from '../i18n/core'
import { getTranslation, setRequestLang } from '../i18n/server'
import { absoluteUrl, productPath, routePath, serviceTopicPath } from '../lib/routes'
import { ORGANIZATION_ID } from '../lib/schema'
import { JsonLd, pageMetadata } from '../lib/seo'

const PARTS = ['problem', 'approach', 'delivery'] as const
const QUESTIONS = ['q1', 'q2', 'q3', 'q4'] as const
/** Kapsam ve fiyat bölümlerinin maddeleri: serviceTopicsPage.items.<id>.{scope,price}.<madde> */
const LISTS = ['scope', 'price'] as const
const LIST_ITEMS = ['i1', 'i2', 'i3', 'i4'] as const

export const serviceTopicParams = () => services.map((service) => ({ slug: service.slug }))

export const serviceTopicMetadata = (lang: Language, slug: string) => {
  const service = findServiceBySlug(slug)
  if (!service) return {}
  const { t } = getTranslation(lang)
  const base = `serviceTopicsPage.items.${service.id}`
  return pageMetadata({ lang, path: serviceTopicPath(service.slug), title: t(`${base}.title`), description: t(`${base}.description`) })
}

/**
 * Hizmet sayfası: /services/<slug>. Giriş, üç bölüm (sorun, yaklaşım, teslim), kapsam, fiyatı belirleyenler,
 * bu alanda yapılan işler ve SSS. Arama motorları için Service ve FAQPage
 * yapısal verisi yayınlanır.
 */
export function ServiceTopicPage({ lang, slug }: { lang: Language; slug: string }) {
  setRequestLang(lang)
  const { t } = getTranslation()
  const service = findServiceBySlug(slug)
  if (!service) notFound()
  const base = `serviceTopicsPage.items.${service.id}`
  const works = productsForService(service.id)
  const others = services.filter((item) => item.id !== service.id)
  const url = absoluteUrl(serviceTopicPath(service.slug), lang)

  // Hizmet, SSS ve bu hizmette yapılan işler: arama motorları ve yapay zekâ aramaları için
  const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': `${url}#service`,
          name: t(`${base}.title`),
          description: t(`${base}.description`),
          serviceType: t(`services.items.${service.id}.title`),
          url,
          provider: { '@id': ORGANIZATION_ID },
          areaServed: { '@type': 'Country', name: 'Türkiye' },
          ...(works.length > 0 && {
            subjectOf: works.map((item) => ({
              '@type': 'CreativeWork',
              name: t(`products.items.${item.key}.name`),
              url: absoluteUrl(productPath(item.id), lang),
            })),
          }),
        },
        {
          '@type': 'FAQPage',
          '@id': `${url}#faq`,
          mainEntity: QUESTIONS.map((question) => ({
            '@type': 'Question',
            name: t(`${base}.questions.${question}.title`),
            acceptedAnswer: { '@type': 'Answer', text: t(`${base}.questions.${question}.answer`) },
          })),
        },
      ],
  }

  return (
    <article className="page service-topic-page">
      <JsonLd data={schema} />
      <Breadcrumbs items={[
        { label: t('nav.breadcrumbHome'), to: routePath('home') },
        { label: t('nav.services'), to: routePath('services') },
        { label: t(`${base}.title`) },
      ]} path={serviceTopicPath(service.slug)} />
      <header className="page-head">
        <p className="kicker">{t('serviceTopicsPage.kicker')}</p>
        <h1>{t(`${base}.title`)}</h1>
        <p className="page-lead">{t(`${base}.lead`)}</p>
      </header>
      <div className="service-topic-sections">
        {PARTS.map((part, index) => (
          <section className="page-section service-topic-section" key={part}>
            <span className="service-topic-index">0{index + 1}</span>
            <div>
              <h2>{t(`${base}.parts.${part}.title`)}</h2>
              <p>{t(`${base}.parts.${part}.text`)}</p>
            </div>
          </section>
        ))}
      </div>

      {LISTS.map((list) => (
        <section className="page-section" key={list}>
          <h2 className="section-label">{t(`serviceTopicsPage.${list}Title`)}</h2>
          <dl className="service-topic-list">
            {LIST_ITEMS.map((item) => (
              <div key={item}>
                <dt>{t(`${base}.${list}.${item}.title`)}</dt>
                <dd>{t(`${base}.${list}.${item}.text`)}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      {works.length > 0 && (
        <section className="page-section">
          <h2 className="section-label">{t('serviceTopicsPage.worksTitle')}</h2>
          <div className="related-grid">
            {works.map((item) => (
              <Link className="related-card" key={item.id} to={productPath(item.id)}>
                <ProductIcon product={item} />
                <span className="related-text">
                  <strong>{t(`products.items.${item.key}.name`)}</strong>
                  <span>{t(`products.items.${item.key}.tagline`)}</span>
                </span>
                <Icon name="arrow" className="btn-icon" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="page-section service-topic-faq">
        <h2 className="section-label">{t('serviceTopicsPage.questionsTitle')}</h2>
        <div>
          {QUESTIONS.map((question) => (
            <details key={question}>
              <summary>{t(`${base}.questions.${question}.title`)}</summary>
              <p>{t(`${base}.questions.${question}.answer`)}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="page-section">
        <h2 className="section-label">{t('serviceTopicsPage.othersTitle')}</h2>
        <ul className="service-topic-links">
          {others.map((item) => (
            <li key={item.id}>
              <Link to={serviceTopicPath(item.slug)}>
                <span>
                  <strong>{t(`serviceTopicsPage.items.${item.id}.title`)}</strong>
                  <small>{t(`serviceTopicsPage.items.${item.id}.description`)}</small>
                </span>
                <Icon name="arrow" className="btn-icon" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="product-cta">
        <div>
          <h2>{t('serviceTopicsPage.ctaTitle')}</h2>
          <p>{t('serviceTopicsPage.ctaText')}</p>
        </div>
        <Link className="btn btn-dark" to={routePath('quote')}>
          {t('nav.quote')} <Icon name="arrow" className="btn-icon" />
        </Link>
      </section>
    </article>
  )
}
