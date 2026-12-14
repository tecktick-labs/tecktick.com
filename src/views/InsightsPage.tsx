import { Icon } from '../components/Icons'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Link } from '../components/Link'
import { NewsTimeline, PlatformBadge, type NewsItem } from '../components/NewsTimeline'
import { insightsByDate } from '../data/insights'
import { insightPlatformIcons, type Insight } from '../data/site'
import type { Language } from '../i18n/core'
import { ClientMessages, getTranslation, setRequestLang } from '../i18n/server'
import { formatDate, formatDayParts, formatMonth } from '../lib/format'
import { insightText } from '../lib/insightText'
import { insightPath, routePath } from '../lib/routes'
import { pageMetadata } from '../lib/seo'

export const insightsMetadata = (lang: Language) => {
  const { t } = getTranslation(lang)
  return pageMetadata({ lang, path: routePath('insights'), title: t('insightsPage.title'), description: t('insightsPage.text') })
}

export function InsightsPage({ lang }: { lang: Language }) {
  setRequestLang(lang)
  const { t } = getTranslation()
  const text = insightText(t, lang)

  const featured = insightsByDate.find((item) => item.featured)
  const toItem = (item: Insight): NewsItem => ({
    id: item.id,
    to: insightPath(item.id),
    date: item.date,
    monthLabel: formatMonth(`${item.date.slice(0, 7)}-01`, lang),
    ...formatDayParts(item.date, lang),
    platform: item.platform,
    platformIcon: insightPlatformIcons[item.platform],
    platformLabel: t(`insightsPage.platforms.${item.platform}`),
    tag: text(item, 'tag'),
    status: text(item, 'status'),
    title: text(item, 'title'),
    excerpt: text(item, 'excerpt'),
  })
  const stream = insightsByDate.filter((item) => item.id !== featured?.id).map(toItem)

  return (
    <div className="page news">
      <Breadcrumbs
        items={[
          { label: t('nav.breadcrumbHome'), to: routePath('home') },
          { label: t('nav.insights') },
        ]}
        path={routePath('insights')}
      />

      <header className="page-head">
        <p className="kicker">{t('insightsPage.kicker')}</p>
        <h1>{t('insightsPage.title')}</h1>
        <p className="page-lead">{t('insightsPage.text')}</p>
      </header>

      {/* Öne çıkan not: sayfanın başında tek, sade koyu satır */}
      {featured && (
        <Link className="news-featured" to={insightPath(featured.id)}>
          <span className="news-featured-flag">{t('insightsPage.featured')}</span>
          <span className="news-featured-main">
            <span className="news-featured-meta">
              <PlatformBadge item={toItem(featured)} />
              <time dateTime={featured.date}>{formatDate(featured.date, lang)}</time>
            </span>
            <strong>{text(featured, 'title')}</strong>
          </span>
          <span className="news-featured-cta">
            {t('insightsPage.readMore')}
            <Icon name="arrow" className="btn-icon" />
          </span>
        </Link>
      )}

      <ClientMessages sections={['insightsPage.progress', 'insightsPage.allLoaded', 'insightsPage.loadMore']}>
        <NewsTimeline stream={stream} />
      </ClientMessages>
    </div>
  )
}
