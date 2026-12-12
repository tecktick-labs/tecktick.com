import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router-dom'
import { Icon } from './Icons'
import { Wordmark } from './Logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { navRoutes, routePath, serviceTopicPath, type RouteKey } from '../lib/routes'
import { productFilters, services } from '../data/site'

type SubItem = { key: string; to: string; icon: string; label: string; text?: string }

/** Projeler alt menüsündeki filtrelerin ikonları */
const FILTER_ICONS: Record<string, string> = {
  web: 'web',
  mobile: 'mobile',
  automation: 'plug',
  ai: 'chat',
  game: 'gamepad',
}

export function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Alt menüler: Hizmetler beş hizmet sayfasını, Projeler filtreleri açar
  const submenus: Partial<Record<RouteKey, SubItem[]>> = {
    services: services.map((service) => ({
      key: service.id,
      to: serviceTopicPath(service.slug),
      icon: service.icon,
      label: t(`services.items.${service.id}.title`),
      text: t(`services.items.${service.id}.description`),
    })),
    products: productFilters
      .filter((filter) => filter.key !== 'all')
      .map((filter) => ({
        key: filter.key,
        to: `${routePath('products')}?filter=${filter.key}`,
        icon: FILTER_ICONS[filter.key] ?? 'spark',
        label: t(`productsPage.filters.${filter.key}`),
      })),
  }

  return (
    <header className={`topbar${scrolled ? ' is-scrolled' : ''}`}>
      <div className="topbar-inner">
        <Link className="brand" to={routePath('home')} aria-label={t('nav.homeAria')}>
          <Wordmark />
        </Link>

        <nav className={`nav${open ? ' is-open' : ''}`} aria-label={t('nav.main')}>
          {navRoutes.map((item) => {
            const link = (
              <NavLink
                key={item.key}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
                onClick={() => setOpen(false)}
              >
                {t(`nav.${item.key}`)}
                {submenus[item.key] && <Icon name="chevronDown" className="nav-chevron" />}
              </NavLink>
            )
            const items = submenus[item.key]
            if (!items) return link

            return (
              <div className="nav-item has-menu" key={item.key}>
                {link}
                <div className={`nav-menu${items.some((sub) => sub.text) ? ' is-wide' : ''}`}>
                  <ul>
                    {items.map((sub) => (
                      <li key={sub.key}>
                        <Link to={sub.to} onClick={() => setOpen(false)}>
                          <span className="nav-menu-icon">
                            <Icon name={sub.icon} />
                          </span>
                          <span className="nav-menu-text">
                            <strong>{sub.label}</strong>
                            {sub.text && <small>{sub.text}</small>}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link className="nav-menu-all" to={item.path} onClick={() => setOpen(false)}>
                    {t('common.viewAll')}
                    <Icon name="arrow" className="btn-icon" />
                  </Link>
                </div>
              </div>
            )
          })}
          {/* Dar ekranda üst bardaki buton gizlendiği için menüde yer alır */}
          <Link
            className="nav-cta"
            to={routePath('contact')}
            onClick={() => setOpen(false)}
          >
            {t('common.letsTalk')}
          </Link>
        </nav>

        <div className="topbar-actions">
          <LanguageSwitcher />
          <Link className="btn btn-dark btn-sm topbar-cta" to={routePath('contact')}>
            {t('common.letsTalk')}
            <Icon name="arrow" className="btn-icon" />
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-label={t('nav.toggle')}
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}
