import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Icon } from '../components/Icons'
import { ProductIcon } from '../components/ProductIcon'
import { findServiceBySlug, productsForService, services } from '../data/site'
import { useDocumentMeta, useStructuredData } from '../hooks/useDocumentMeta'
import { localizedPath, productPath, routePath, serviceTopicPath } from '../lib/routes'

const PARTS = ['problem', 'approach', 'delivery'] as const
const QUESTIONS = ['q1', 'q2', 'q3', 'q4'] as const
const SITE_ORIGIN = 'https://tecktick.com'

/**
 * Hizmet sayfası: /services/<slug>. Giriş, üç bölüm (sorun, yaklaşım, teslim),
 * bu alanda yapılan işler ve SSS. Arama motorları için Service ve FAQPage
 * yapısal verisi yayınlanır.
 */
export function ServiceTopicPage() {
  const { t, i18n } = useTranslation()
  const { topicId } = useParams()
  const service = findServiceBySlug(topicId)
  const base = service ? `serviceTopicsPage.items.${service.id}` : ''
  const language = i18n.resolvedLanguage ?? i18n.language
  useDocumentMeta(service ? t(`${base}.title`) : undefined, service ? t(`${base}.description`) : undefined)

  const schema = useMemo(() => {
    if (!service) return null
    const url = SITE_ORIGIN + localizedPath(serviceTopicPath(service.slug), language)
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': `${url}#service`,
          name: t(`${base}.title`),
          description: t(`${base}.description`),
          serviceType: t(`services.items.${service.id}.title`),
          url,
          provider: { '@id': `${SITE_ORIGIN}/#organization` },
          areaServed: { '@type': 'Country', name: 'Türkiye' },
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
  }, [service, base, language, t])
  useStructuredData(schema)

  if (!service) return <Navigate to={routePath('services')} replace />

  const works = productsForService(service.id)
  const others = services.filter((item) => item.id !== service.id)

  return (
    <article className="page service-topic-page">
      <Breadcrumbs items={[
        { label: t('nav.breadcrumbHome'), to: routePath('home') },
        { label: t('nav.services'), to: routePath('services') },
        { label: t(`${base}.title`) },
      ]} />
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
