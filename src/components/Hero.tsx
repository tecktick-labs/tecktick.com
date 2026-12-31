import { getTranslation } from '../i18n/server'
import { Link } from './Link'
import { Icon } from './Icons'
import { heroShots, motto, siteStats, statKeys } from '../data/site'
import { routePath } from '../lib/routes'

/** Yayındaki işlerin gerçek ekranları: bir site ve iki uygulama */
function HeroShots() {
  const { t } = getTranslation()
  const name = (key: string) => t(`products.items.${key}.name`)

  return (
    <div className="hero-shots">
      <div className="browser-frame">
        <span className="browser-bar" aria-hidden="true"><i /><i /><i /></span>
        <img src={heroShots.browser.src} width={1200} height={750} alt={name(heroShots.browser.key)} fetchPriority="high" />
      </div>
      {heroShots.phones.map((phone) => (
        <img className="phone-shot" key={phone.key} src={phone.src} width={480} height={1030} alt={name(phone.key)} />
      ))}
    </div>
  )
}

export function Hero() {
  const { t } = getTranslation()

  return (
    <section className="hero" id="top">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="kicker">{t('hero.kicker')}</p>
          <h1>
            <strong>{t('hero.titleStrong')}</strong>
            <span>{t('hero.titleSoft')}</span>
          </h1>
          <p className="lead">{t('hero.lead')}</p>
          <div className="hero-actions">
            <Link className="btn btn-glow" to={routePath('contact')}>
              {t('hero.ctaPrimary')}
              <Icon name="arrow" className="btn-icon" />
            </Link>
            <Link className="btn btn-ghost" to={routePath('services')}>
              <span className="icon-dot">
                <Icon name="grid" />
              </span>
              {t('hero.ctaSecondary')}
            </Link>
          </div>
          <p className="hero-slogan">{t('hero.slogan')}</p>
        </div>

        <div className="hero-visual"><HeroShots /></div>
      </div>

      <div className="stats-bar">
        <div className="stats-grid">
          {statKeys.map((key) => (
            <div className="stat" key={key}>
              <strong>{siteStats[key]}</strong>
              <span>{t(`stats.${key}.label`)}</span>
            </div>
          ))}
        </div>
        <p className="stats-motto">
          <i />
          {motto}
        </p>
      </div>
    </section>
  )
}
