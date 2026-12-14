import { marked } from 'marked'
import { notFound } from 'next/navigation'
import { Icon } from '../components/Icons'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Link } from '../components/Link'
import { findInsight, insights, insightsByDate } from '../data/insights'
import type { Language } from '../i18n/core'
import { getTranslation, setRequestLang } from '../i18n/server'
import { formatDate } from '../lib/format'
import { insightMarkdown, insightText } from '../lib/insightText'
import { SITE_ORIGIN, absoluteUrl, insightPath, routePath } from '../lib/routes'
import { FOUNDER_ID, ORGANIZATION_ID } from '../lib/schema'
import { DEFAULT_SHARE_IMAGE, JsonLd, pageMetadata } from '../lib/seo'

const BODY_KEYS = ['p1', 'p2', 'p3'] as const

export const insightParams = () => insights.map((item) => ({ insightId: item.id }))

export const insightMetadata = (lang: Language, id: string) => {
  const item = findInsight(id)
  if (!item) return {}
  const { t } = getTranslation(lang)
  const text = insightText(t, lang)
  return pageMetadata({
    lang,
    path: insightPath(item.id),
    title: text(item, 'title'),
    description: text(item, 'excerpt'),
    image: item.image,
    type: 'article',
    publishedTime: item.date,
  })
}

export function InsightPage({ lang, insightId }: { lang: Language; insightId: string }) {
  setRequestLang(lang)
  const { t } = getTranslation()
  const item = findInsight(insightId)
  if (!item) notFound()
  const text = insightText(t, lang)
  const language = lang

  const title = text(item, 'title')
  const summary = text(item, 'excerpt')
  const markdown = insightMarkdown(item, language)
  const related = insightsByDate.filter((other) => other.id !== item.id).slice(0, 3)
  const url = absoluteUrl(insightPath(item.id), lang)

  // Arama motorları ve yapay zekâ aramaları yazıyı tarih ve yazarıyla tanır
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: title,
    description: summary,
    datePublished: item.date,
    dateModified: item.date,
    inLanguage: lang,
    image: SITE_ORIGIN + (item.image ?? DEFAULT_SHARE_IMAGE),
    articleSection: text(item, 'tag'),
    author: { '@id': FOUNDER_ID },
    publisher: { '@id': ORGANIZATION_ID },
    mainEntityOfPage: url,
    url,
  }

  return (
    <article className="page note-page">
      <JsonLd data={schema} />
      <Breadcrumbs
        items={[
          { label: t('nav.breadcrumbHome'), to: routePath('home') },
          { label: t('nav.insights'), to: routePath('insights') },
          { label: title },
        ]}
        path={insightPath(item.id)}
      />

      <header className="note-head">
        <span className="news-meta">
          <span className="tag">{text(item, 'tag')}</span>
          <span className="insight-status">
            {text(item, 'status')}
          </span>
        </span>
        <h1>{title}</h1>
        <p className="note-lead">{summary}</p>
        <p className="note-date">
          {t('insightsPage.publishedOn')}{' '}
          <time dateTime={item.date}>{formatDate(item.date, language)}</time>
        </p>
      </header>

      {markdown ? (
        // Gövde repodaki Markdown dosyasından gelir; dış kaynaklı içerik değildir
        <div
          className="note-body"
          dangerouslySetInnerHTML={{ __html: marked.parse(markdown, { async: false }) }}
        />
      ) : (
        <div className="note-body">
          {BODY_KEYS.map((key) => (
            <p key={key}>{t(`insights.items.${item.key}.body.${key}`)}</p>
          ))}
        </div>
      )}

      <section className="page-section">
        <h2 className="section-label">{t('insightsPage.relatedTitle')}</h2>
        <ul className="note-related">
          {related.map((other) => (
            <li key={other.id}>
              <Link to={insightPath(other.id)}>
                <span className="note-related-main">
                  <strong>{text(other, 'title')}</strong>
                  <span>{text(other, 'tag')}</span>
                </span>
                <time dateTime={other.date}>
                  {formatDate(other.date, language)}
                </time>
                <Icon name="arrow" className="btn-icon" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="note-foot">
        <Link className="back-link" to={routePath('insights')}>
          <Icon name="arrowLeft" className="btn-icon" />
          {t('insightsPage.backToList')}
        </Link>
      </div>
    </article>
  )
}
