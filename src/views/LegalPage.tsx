import { notFound } from 'next/navigation'
import { Icon } from '../components/Icons'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Link } from '../components/Link'
import type { Language } from '../i18n/core'
import { getTranslation, setRequestLang } from '../i18n/server'
import { formatDate } from '../lib/format'
import { legalPath, routePath } from '../lib/routes'
import { pageMetadata } from '../lib/seo'
import { findLegalPage, legalPages } from '../data/site'

export const legalParams = () => legalPages.map((page) => ({ legalId: page.id }))

export const legalMetadata = (lang: Language, id: string) => {
  const page = findLegalPage(id)
  if (!page) return {}
  const { t } = getTranslation(lang)
  return pageMetadata({ lang, path: legalPath(page.id), title: t(`legal.pages.${page.key}.title`), description: t(`legal.pages.${page.key}.intro`) })
}

type LegalSection = {
  heading: string
  body: string[]
  items?: string[]
}

export function LegalPage({ lang, legalId }: { lang: Language; legalId: string }) {
  setRequestLang(lang)
  const { t } = getTranslation()
  const page = findLegalPage(legalId)
  if (!page) notFound()

  const base = `legal.pages.${page.key}`
  const title = t(`${base}.title`)
  const intro = t(`${base}.intro`)
  const language = lang
  const sections = t.object<LegalSection[]>(`${base}.sections`)

  return (
    <article className="page legal-page">
      <Breadcrumbs
        items={[
          { label: t('nav.breadcrumbHome'), to: routePath('home') },
          { label: title },
        ]}
        path={legalPath(page.id)}
      />

      <header className="legal-head">
        <h1>{title}</h1>
        <p className="legal-intro">{intro}</p>
        <p className="legal-updated">
          {t('legal.updated')}{' '}
          <time dateTime={page.updated}>
            {formatDate(page.updated, language)}
          </time>
        </p>
      </header>

      <div className="legal-body">
        {sections.map((section, index) => (
          <section key={section.heading}>
            <h2>
              <span className="legal-number">
                {String(index + 1).padStart(2, '0')}
              </span>
              {section.heading}
            </h2>
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.items && (
              <ul>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <footer className="legal-foot">
        <p>{t('legal.contactNote')}</p>
        <Link className="back-link" to={routePath('home')}>
          <Icon name="arrowLeft" className="btn-icon" />
          {t('legal.backToHome')}
        </Link>
      </footer>
    </article>
  )
}
