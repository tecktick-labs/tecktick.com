'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from './Link'
import { Icon } from './Icons'

/** Otomatik geçiş aralığı; kullanıcı bir sekmeye dokunduğunda durur */
const ROTATE_MS = 6500

export type ShowcaseItem = {
  id: string
  icon: string
  to: string
  title: string
  command: string
  steps: string[]
  works: string[]
}

export type ShowcaseLabels = {
  kicker: string
  title: string
  file: string
  live: string
  open: string
}

/**
 * Ana sayfadaki "bilişim çözümleri" bölümü: solda beş hizmet, sağda seçilen
 * hizmeti bir terminal çıktısı gibi satır satır yazan koyu pencere.
 * Ön render ilk hizmeti gösterir; geçişler yalnızca tarayıcıda başlar.
 */
export function TechShowcaseView({ items, labels }: { items: ShowcaseItem[]; labels: ShowcaseLabels }) {
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(false)
  const paused = useRef(false)

  // Hareket azaltma tercihi yoksa sekmeler kendiliğinden döner
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setAuto(!reduce)
  }, [])

  useEffect(() => {
    if (!auto) return
    const timer = window.setInterval(() => {
      if (!paused.current) setActive((index) => (index + 1) % items.length)
    }, ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [auto])

  const service = items[active]
  const works = service.works

  const choose = (index: number) => {
    setActive(index)
    setAuto(false)
  }

  return (
    <section
      className="section tech-showcase"
      onMouseEnter={() => { paused.current = true }}
      onMouseLeave={() => { paused.current = false }}
    >
      <div className="section-title">
        <p className="kicker">{labels.kicker}</p>
        <h2>{labels.title}</h2>
      </div>

      <div className="tech-stage">
        <div className="tech-tabs" role="tablist" aria-label={labels.kicker}>
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`tech-tab-${item.id}`}
              aria-selected={index === active}
              aria-controls="tech-panel"
              className={`tech-tab${index === active ? ' is-active' : ''}`}
              onClick={() => choose(index)}
            >
              <span className="tech-tab-num">{String(index + 1).padStart(2, '0')}</span>
              <Icon name={item.icon} className="tech-tab-icon" />
              <span className="tech-tab-title">{item.title}</span>
              {/* Otomatik geçişte kalan süreyi gösteren ince çizgi */}
              {index === active && auto && <i className="tech-tab-timer" style={{ animationDuration: `${ROTATE_MS}ms` }} />}
            </button>
          ))}
        </div>

        <div
          className="tech-terminal"
          role="tabpanel"
          id="tech-panel"
          aria-labelledby={`tech-tab-${service.id}`}
        >
          <div className="dev-window-bar">
            <span className="code-card-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="dev-window-tab">{labels.file}</span>
          </div>
          {/* key değişince satırlar yeniden yazılır */}
          <div className="tech-terminal-body" key={service.id}>
            <p className="tech-line tech-command" style={{ '--i': 0 } as CSSProperties}>
              <span className="tech-prompt">$</span> {service.command}
            </p>
            {service.steps.map((step, index) => (
              <p className="tech-line" key={index} style={{ '--i': index + 1 } as CSSProperties}>
                <Icon name="check" className="tech-check" />
                {step}
              </p>
            ))}
            {works.length > 0 && (
              <p className="tech-line tech-result" style={{ '--i': 4 } as CSSProperties}>
                <span className="tech-arrow">→</span> {labels.live}: {works.join(', ')}
              </p>
            )}
            <p className="tech-line tech-outro" style={{ '--i': 5 } as CSSProperties}>
              <Link className="tech-link" to={service.to}>
                {labels.open}
                <Icon name="arrow" className="btn-icon" />
              </Link>
              <span className="tech-cursor" aria-hidden="true" />
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
