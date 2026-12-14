import { Link } from './Link'
import { Icon } from './Icons'
import { Wordmark } from './Logo'
import { HideOnPath } from './HideOnPath'
import { ConsentManageButton } from './CookieConsent'
import { legalPages } from '../data/site'
import { getTranslation } from '../i18n/server'
import { footerRoutes, legalPath, routePath } from '../lib/routes'

export function Footer() {
  const { t } = getTranslation()

  return (
    <footer className="footer" id="contact">
      {/* İletişim sayfasında aynı çağrı iki kez görünmesin */}
      <HideOnPath path={routePath('contact')}>
        <div className="cta">
          <div>
            <p className="kicker kicker-light">{t('footer.kicker')}</p>
            <h2 className="multiline">{t('footer.title')}</h2>
          </div>
          <div className="cta-side">
            <Link className="btn btn-mint" to={routePath('contact')}>
              {t('productPages.ctaButton')}
              <Icon name="arrow" className="btn-icon" />
            </Link>
          </div>
        </div>
      </HideOnPath>

      <div className="footer-bottom">
        <Link className="brand" to={routePath('home')}>
          <Wordmark variant="light" />
        </Link>
        <nav className="footer-nav" aria-label={t('nav.footer')}>
          {footerRoutes.map((item) => (
            <Link key={item.key} to={item.path}>
              {t(`nav.${item.key}`)}
            </Link>
          ))}
        </nav>
        <p className="copyright">
          {t('footer.copyright', { year: new Date().getFullYear() })}
        </p>
      </div>

      <div className="footer-legal">
        <nav aria-label={t('legal.navLabel')}>
          {legalPages.map((page) => (
            <Link key={page.id} to={legalPath(page.id)}>
              {t(`legal.pages.${page.key}.title`)}
            </Link>
          ))}
          <ConsentManageButton label={t('consent.manage')} />
        </nav>
      </div>
    </footer>
  )
}
