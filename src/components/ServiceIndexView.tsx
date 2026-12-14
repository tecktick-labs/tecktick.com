'use client'

import { useEffect, useRef, useState } from 'react'
import { Link } from './Link'
import { Icon } from './Icons'
import { SERVICE_PARAM } from '../lib/routes'

export type ServiceRow = {
  id: string
  to: string
  title: string
  description: string
  tags: string[]
  text: string
  points: string[]
}

/**
 * Hizmetler sayfasındaki numaralı satırlar. Her satır açılır; eski
 * /services?service=<id> bağlantılarıyla gelindiğinde ilgili satır açık,
 * ekrana kaydırılmış ve odakta gelir. Seçim adres satırında tutulur.
 */
export function ServiceIndexView({ rows, detailLink }: { rows: ServiceRow[]; detailLink: string }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const toggles = useRef(new Map<string, HTMLButtonElement>())

  // Ön render tüm satırları kapalı basar; adresteki seçim tarayıcıda okunur
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get(SERVICE_PARAM)
    if (!rows.some((row) => row.id === requested)) return
    setOpenId(requested)
    const button = toggles.current.get(requested!)
    button?.closest('li')?.scrollIntoView({ block: 'start' })
    button?.focus({ preventScroll: true })
  }, [rows])

  const toggle = (id: string) => {
    const next = openId === id ? null : id
    setOpenId(next)
    const url = new URL(window.location.href)
    if (next) url.searchParams.set(SERVICE_PARAM, next)
    else url.searchParams.delete(SERVICE_PARAM)
    window.history.replaceState(window.history.state, '', url)
  }

  return (
    <ol className="service-index">
      {rows.map((row, index) => {
        const isOpen = openId === row.id
        const panelId = `service-panel-${row.id}`

        return (
          <li className={`service-row${isOpen ? ' is-open' : ''}`} key={row.id}>
            <div className="service-row-head">
              <span className="service-row-number">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="service-row-body">
                <h3>
                  <button
                    type="button"
                    className="service-row-toggle"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(row.id)}
                    ref={(element) => {
                      if (element) toggles.current.set(row.id, element)
                      else toggles.current.delete(row.id)
                    }}
                  >
                    {row.title}
                  </button>
                </h3>
                <p>{row.description}</p>
              </div>
              <ul className="meta-row service-row-tags">
                {row.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <span className="service-row-icon" aria-hidden="true">
                <Icon name="plus" />
              </span>
            </div>

            {/* Kapalı satırın metni de HTML'de durur; arama motorları okuyabilir */}
            <div className="service-row-panel" id={panelId} hidden={!isOpen}>
              <p>{row.text}</p>
              <ul className="service-row-points">
                {row.points.map((point) => (
                  <li key={point}>
                    <Icon name="check" />
                    {point}
                  </li>
                ))}
              </ul>
              <Link className="text-link" to={row.to}>
                {detailLink}
                <Icon name="arrow" className="btn-icon" />
              </Link>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
