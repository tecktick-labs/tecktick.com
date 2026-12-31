import { Icon } from '../components/Icons'
import { Link } from '../components/Link'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { ServiceIndex } from '../components/ServiceIndex'
import type { Language } from '../i18n/core'
import { getTranslation, setRequestLang } from '../i18n/server'
import { routePath } from '../lib/routes'
import { pageMetadata } from '../lib/seo'
import {
  approachSteps,
  capabilities,
  promiseKeys,
  stackBrand,
  toolGroups,
} from '../data/site'

/** Açılır satırda gösterilen toplam araç sayısı */
const toolCount = toolGroups.reduce((total, group) => total + group.items.length, 0)

export const servicesMetadata = (lang: Language) => {
  const { t } = getTranslation(lang)
  return pageMetadata({ lang, path: routePath('services'), title: t('servicesPage.metaTitle'), description: t('servicesPage.description') })
}

export function ServicesPage({ lang }: { lang: Language }) {
  setRequestLang(lang)
  const { t } = getTranslation()

  return (
    <div className="page services-page">
      <Breadcrumbs
        items={[
          { label: t('nav.breadcrumbHome'), to: routePath('home') },
          { label: t('nav.services') },
        ]}
        path={routePath('services')}
      />

      <header className="page-head is-compact">
        <h1>{t('servicesPage.title')}</h1>
      </header>

      {/* 1. Başlıca alanlar: numaralı, açılır satırlar (ana sayfadaki kartlar burada tekrarlanmaz) */}
      <section className="page-section">
        <h2 className="section-label">{t('servicesPage.offerTitle')}</h2>
        <ServiceIndex />
      </section>

      {/* 2. Slogan bandı */}
      <SloganBand text={t('servicesPage.slogan1')} />

      {/* 3. Yapabildiklerimiz: yoğun iki sütunlu liste */}
      <section className="page-section">
        <h2 className="section-label">{t('servicesPage.capabilityTitle')}</h2>
        <ul className="capability-grid">
          {capabilities.map((item) => (
            <li className="capability" key={item.key}>
              <span className="capability-icon">
                <Icon name={item.icon} />
              </span>
              <span className="capability-text">
                <strong>{t(`servicesPage.capabilities.${item.key}.title`)}</strong>
                <span>{t(`servicesPage.capabilities.${item.key}.text`)}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. Süreç: dar dikey akış, yanında sabit duran not */}
      <section className="page-section process">
        <div className="process-main">
          <h2 className="section-label">{t('servicesPage.howTitle')}</h2>
          <ol className="process-steps">
            {approachSteps.map((item) => (
              <li key={item.key}>
                <span className="process-marker">{item.step}</span>
                <div className="process-body">
                  <strong>{t(`approach.steps.${item.key}.title`)}</strong>
                  <p>{t(`approach.steps.${item.key}.description`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <aside className="promise">
          <p className="promise-slogan">{t('servicesPage.slogan2')}</p>
          <span className="promise-label">{t('servicesPage.promise.title')}</span>
          <ul>
            {promiseKeys.map((key) => (
              <li key={key}>
                <Icon name="check" />
                {t(`servicesPage.promise.${key}`)}
              </li>
            ))}
          </ul>
        </aside>
      </section>

      {/* 5. Araçlar: kapalı gelen, tıklanınca açılan satır */}
      <section className="page-section">
        <details className="tools-disclosure">
          <summary>
            <span className="tools-summary">
              <span className="tools-label">{t('servicesPage.toolsTitle')}</span>
              <span className="tools-brand">
                {stackBrand.first} <em>{stackBrand.second}</em>
              </span>
              <span className="tools-hint">{t('servicesPage.toolsHint')}</span>
            </span>
            <span className="tools-actions">
              <span className="tools-count">
                {t('servicesPage.toolsCount', { count: toolCount })}
              </span>
              <span className="tools-toggle" aria-hidden="true">
                <Icon name="plus" />
              </span>
            </span>
          </summary>

          <div className="tools-content">
            <p className="tools-note">{t('servicesPage.toolsNote')}</p>
            <div className="tool-groups">
              {toolGroups.map((group) => (
                <div className="tool-group" key={group.key}>
                  <span className="tool-group-label">
                    {t(`servicesPage.tools.${group.key}`)}
                  </span>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </details>
      </section>

      <section className="product-cta">
        <div>
          <h2>{t('servicesPage.ctaTitle')}</h2>
          <p>{t('servicesPage.ctaText')}</p>
        </div>
        <Link className="btn btn-dark" to={routePath('quote')}>
          {t('nav.quote')}
          <Icon name="arrow" className="btn-icon" />
        </Link>
      </section>
    </div>
  )
}

/** Bölümleri ayıran tam genişlikte slogan bandı */
function SloganBand({ text }: { text: string }) {
  return (
    <section className="slogan-band">
      <i className="rule" />
      <p>{text}</p>
    </section>
  )
}
