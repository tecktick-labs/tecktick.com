'use client'

import { useEffect, useRef, useState, type Ref } from 'react'
import { Icon } from './Icons'
import { Link } from './Link'
import { useTranslation } from '../i18n/client'

/** İlk açılışta ve her "daha fazla" tıklamasında eklenen not sayısı */
const PAGE_SIZE = 5

export type NewsItem = {
  id: string
  to: string
  date: string
  /** Ay başlığı: "Aralık 2026" */
  monthLabel: string
  day: string
  month: string
  platformIcon: string
  platform: string
  platformLabel: string
  tag: string
  status: string
  title: string
  excerpt: string
}

type MonthGroup = { month: string; label: string; items: NewsItem[] }

/** Tarihe göre sıralı notları ay başlıkları altında toplar */
function groupByMonth(items: NewsItem[]): MonthGroup[] {
  return items.reduce<MonthGroup[]>((groups, item) => {
    const month = item.date.slice(0, 7)
    const last = groups[groups.length - 1]
    if (last && last.month === month) {
      return [...groups.slice(0, -1), { ...last, items: [...last.items, item] }]
    }
    return [...groups, { month, label: item.monthLabel, items: [item] }]
  }, [])
}

/**
 * Notlar ay başlıkları altında, yeniden eskiye bir zaman çizelgesinde akar.
 * İlk açılışta 5 not görünür, "Daha fazla göster" her tıklamada 5 not ekler.
 */
export function NewsTimeline({ stream }: { stream: NewsItem[] }) {
  const { t } = useTranslation()
  const [shown, setShown] = useState(PAGE_SIZE)
  const firstNewRef = useRef<HTMLAnchorElement>(null)
  const [focusIndex, setFocusIndex] = useState<number | null>(null)

  const visible = stream.slice(0, shown)
  const hasMore = shown < stream.length

  // Yeni yüklenen ilk nota odak taşınır; klavyeyle gezen kaldığı yerden devam eder
  useEffect(() => {
    if (focusIndex !== null) firstNewRef.current?.focus()
  }, [focusIndex])

  const loadMore = () => {
    setFocusIndex(shown)
    setShown((count) => count + PAGE_SIZE)
  }

  return (
    <section className="page-section news-timeline" aria-live="polite">
      {groupByMonth(visible).map((group) => (
        <div className="news-month" key={group.month}>
          <h2 className="news-month-label">{group.label}</h2>
          <ol className="news-stream">
            {group.items.map((item) => {
              const index = visible.indexOf(item)
              return (
                <NewsRow
                  key={item.id}
                  item={item}
                  isNew={focusIndex !== null && index >= focusIndex}
                  linkRef={index === focusIndex ? firstNewRef : undefined}
                />
              )
            })}
          </ol>
        </div>
      ))}

      <div className="news-more">
        <span className="news-progress" aria-hidden="true">
          <span style={{ width: `${(visible.length / Math.max(stream.length, 1)) * 100}%` }} />
        </span>
        <p>
          {hasMore
            ? t('insightsPage.progress', { shown: visible.length, total: stream.length })
            : t('insightsPage.allLoaded')}
        </p>
        {hasMore && (
          <button type="button" className="btn btn-outline" onClick={loadMore}>
            {t('insightsPage.loadMore')}
            <Icon name="plus" className="btn-icon" />
          </button>
        )}
      </div>
    </section>
  )
}

/** Tür rozeti: ikon + "Web", "Mobil" gibi kısa etiket */
export function PlatformBadge({ item }: { item: Pick<NewsItem, 'platform' | 'platformIcon' | 'platformLabel'> }) {
  return (
    <span className={`type-badge type-${item.platform}`}>
      <Icon name={item.platformIcon} className="type-badge-icon" />
      {item.platformLabel}
    </span>
  )
}

/** Zaman çizelgesindeki tek not: tarih bloğu, rozetler, başlık ve özet */
function NewsRow({ item, isNew, linkRef }: { item: NewsItem; isNew: boolean; linkRef?: Ref<HTMLAnchorElement> }) {
  return (
    <li className={`news-row${isNew ? ' is-new' : ''}`}>
      <time className="news-date" dateTime={item.date}>
        <strong>{item.day}</strong>
        <span>{item.month}</span>
      </time>
      <Link className="news-row-card" to={item.to} ref={linkRef}>
        <span className="news-row-badges">
          <PlatformBadge item={item} />
          <span className="tag">{item.tag}</span>
          <span className="insight-status">{item.status}</span>
        </span>
        <span className="news-row-body">
          <strong>{item.title}</strong>
          <span>{item.excerpt}</span>
        </span>
        <span className="news-row-arrow" aria-hidden="true">
          <Icon name="arrow" className="btn-icon" />
        </span>
      </Link>
    </li>
  )
}
