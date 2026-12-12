import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Icon } from './Icons'
import { productsForService, services } from '../data/site'
import { serviceTopicPath } from '../lib/routes'

/** Otomatik geçiş aralığı; kullanıcı bir sekmeye dokunduğunda durur */
const ROTATE_MS = 6500
const STEP_KEYS = ['s1', 's2', 's3'] as const
/** Terminalde gösterilen örnek iş sayısı */
const WORK_LIMIT = 3

/**
 * Ana sayfadaki "bilişim çözümleri" bölümü: solda beş hizmet, sağda seçilen
 * hizmeti bir terminal çıktısı gibi satır satır yazan koyu pencere.
 * Ön render ilk hizmeti gösterir; geçişler yalnızca tarayıcıda başlar.
 */
export function TechShowcase() {
  const { t } = useTranslation()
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
      if (!paused.current) setActive((index) => (index + 1) % services.length)
    }, ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [auto])

  const service = services[active]
  const base = `techShowcase.items.${service.id}`
  const works = productsForService(service.id)
    .slice(0, WORK_LIMIT)
    .map((product) => t(`products.items.${product.key}.name`))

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
        <p className="kicker">{t('techShowcase.kicker')}</p>
        <h2>{t('techShowcase.title')}</h2>
      </div>

      <div className="tech-stage">
        <div className="tech-tabs" role="tablist" aria-label={t('techShowcase.kicker')}>
          {services.map((item, index) => (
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
              <span className="tech-tab-title">{t(`services.items.${item.id}.title`)}</span>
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
            <span className="dev-window-tab">{t('techShowcase.file')}</span>
          </div>
          {/* key değişince satırlar yeniden yazılır */}
          <div className="tech-terminal-body" key={service.id}>
            <p className="tech-line tech-command" style={{ '--i': 0 } as CSSProperties}>
              <span className="tech-prompt">$</span> {t(`${base}.command`)}
            </p>
            {STEP_KEYS.map((key, index) => (
              <p className="tech-line" key={key} style={{ '--i': index + 1 } as CSSProperties}>
                <Icon name="check" className="tech-check" />
                {t(`${base}.steps.${key}`)}
              </p>
            ))}
            {works.length > 0 && (
              <p className="tech-line tech-result" style={{ '--i': 4 } as CSSProperties}>
                <span className="tech-arrow">→</span> {t('techShowcase.live')}: {works.join(', ')}
              </p>
            )}
            <p className="tech-line tech-outro" style={{ '--i': 5 } as CSSProperties}>
              <Link className="tech-link" to={serviceTopicPath(service.slug)}>
                {t('techShowcase.open')}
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
