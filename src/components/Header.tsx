import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Icon } from './Icons'
import { Wordmark } from './Logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ProductIcon } from './ProductIcon'
import {
  navRoutes,
  productPath,
  routePath,
  serviceTopicPath,
  type RouteKey,
} from '../lib/routes'
import { navProducts, services, type Product } from '../data/site'

type MenuKey = 'services' | 'products'

type SubItem = {
  key: string
  to: string
  label: string
  text: string
  icon?: string
  product?: Product
}

const MENU_KEYS: RouteKey[] = ['services', 'products']
const isMenuKey = (key: RouteKey): key is MenuKey => MENU_KEYS.includes(key)

/** Fare menüden çıkınca panelin hemen kapanmaması için kısa bekleme */
const CLOSE_DELAY = 140

export function Header() {
  const { t } = useTranslation()
  const { pathname, search } = useLocation()
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState<MenuKey | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const closeTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Sayfa değişince açık panel ve mobil menü kapanır
  useEffect(() => {
    setMenu(null)
    setOpen(false)
  }, [pathname, search])

  useEffect(() => {
    if (!menu) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenu(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menu])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  // Aynı anda tek panel açık kalır: yenisi açılınca öncekinin yerine geçer
  const openMenu = (key: MenuKey) => {
    window.clearTimeout(closeTimer.current)
    setMenu(key)
  }
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setMenu(null), CLOSE_DELAY)
  }
  const closeAll = () => {
    window.clearTimeout(closeTimer.current)
    setMenu(null)
    setOpen(false)
  }

  // Hizmetler beş hizmet sayfasını, Projeler seçili işlerin kendi sayfalarını açar
  const submenus: Record<MenuKey, SubItem[]> = {
    services: services.map((service) => ({
      key: service.id,
      to: serviceTopicPath(service.slug),
      icon: service.icon,
      label: t(`services.items.${service.id}.title`),
      text: t(`services.items.${service.id}.description`),
    })),
    products: navProducts.map((product) => ({
      key: product.id,
      to: productPath(product.id),
      product,
      label: t(`products.items.${product.key}.name`),
      text: t(`products.items.${product.key}.tagline`),
    })),
  }

  const renderVisual = (sub: SubItem) =>
    sub.product ? (
      <ProductIcon product={sub.product} />
    ) : (
      <span className="nav-menu-icon">
        <Icon name={sub.icon ?? 'spark'} />
      </span>
    )

  return (
    <header
      className={`topbar${scrolled ? ' is-scrolled' : ''}${menu ? ' has-panel' : ''}`}
      onMouseLeave={scheduleClose}
    >
      <div className="topbar-inner">
        <Link className="brand" to={routePath('home')} aria-label={t('nav.homeAria')}>
          <Wordmark />
        </Link>

        <nav className={`nav${open ? ' is-open' : ''}`} aria-label={t('nav.main')}>
          {navRoutes.map((item) => {
            const key = item.key
            const hasMenu = isMenuKey(key)
            const link = (
              <NavLink
                key={key}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `nav-link${isActive ? ' is-active' : ''}${hasMenu && menu === key ? ' is-open' : ''}`
                }
                onClick={closeAll}
                onMouseEnter={hasMenu ? () => openMenu(key) : () => scheduleClose()}
                onFocus={hasMenu ? () => openMenu(key) : undefined}
                aria-expanded={hasMenu ? menu === key : undefined}
                aria-controls={hasMenu ? `nav-panel-${key}` : undefined}
              >
                {t(`nav.${key}`)}
                {hasMenu && <Icon name="chevronDown" className="nav-chevron" />}
              </NavLink>
            )
            if (!hasMenu) return link

            return (
              <div className="nav-item" key={key}>
                {link}
                {/* Dar ekranda alt bağlantılar menünün içinde girintili listelenir */}
                <ul className="nav-sublist">
                  {submenus[key].map((sub) => (
                    <li key={sub.key}>
                      <Link to={sub.to} onClick={closeAll}>
                        {renderVisual(sub)}
                        <span>{sub.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
          {/* Dar ekranda üst bardaki buton gizlendiği için menüde yer alır */}
          <Link className="nav-cta" to={routePath('contact')} onClick={closeAll}>
            {t('common.letsTalk')}
          </Link>
        </nav>

        <div className="topbar-actions" onMouseEnter={scheduleClose}>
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

      {/* Geniş ekranda tek, tam genişlikte açılır panel: üst üste binme olmaz */}
      {MENU_KEYS.filter(isMenuKey).map((key) => (
        <div
          key={key}
          id={`nav-panel-${key}`}
          className={`mega${menu === key ? ' is-open' : ''}`}
          onMouseEnter={() => openMenu(key)}
          aria-hidden={menu !== key}
        >
          <div className="mega-inner">
            <div className="mega-intro">
              <span className="kicker">{t(`navMenu.${key}.title`)}</span>
              <p>{t(`navMenu.${key}.lead`)}</p>
              <Link
                className="mega-all"
                to={routePath(key)}
                onClick={closeAll}
                tabIndex={menu === key ? 0 : -1}
              >
                {t(`navMenu.${key}.all`)}
                <Icon name="arrow" className="btn-icon" />
              </Link>
            </div>
            <ul className={`mega-grid is-${key}`}>
              {submenus[key].map((sub) => (
                <li key={sub.key}>
                  <Link to={sub.to} onClick={closeAll} tabIndex={menu === key ? 0 : -1}>
                    {renderVisual(sub)}
                    <span className="mega-text">
                      <strong>{sub.label}</strong>
                      <small>{sub.text}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </header>
  )
}
