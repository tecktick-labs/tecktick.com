import { Icon } from '../components/Icons'
import { Link } from '../components/Link'
import type { Language } from '../i18n/core'
import { getTranslation, setRequestLang } from '../i18n/server'
import { routePath } from '../lib/routes'
import { pageMetadata } from '../lib/seo'

export const notFoundMetadata = (lang: Language) => {
  const { t } = getTranslation(lang)
  return pageMetadata({ lang, path: '/404', title: t('notFound.kicker'), noindex: true })
}

/** Derlemede 404.html ve en/404.html olarak basılır (scripts/postbuild.mjs) */
export function NotFoundPage({ lang }: { lang: Language }) {
  setRequestLang(lang)
  const { t } = getTranslation()

  return (
    <div className="page not-found">
      <p className="kicker">{t('notFound.kicker')}</p>
      <h1 className="multiline">{t('notFound.title')}</h1>
      <p className="page-lead">{t('notFound.text')}</p>
      <div className="not-found-actions">
        <Link className="btn btn-dark" to={routePath('home')}>
          {t('notFound.home')}
          <Icon name="arrow" className="btn-icon" />
        </Link>
        <Link className="btn btn-ghost" to={routePath('products')}>
          {t('notFound.products')}
          <Icon name="arrow" className="btn-icon" />
        </Link>
      </div>
    </div>
  )
}
