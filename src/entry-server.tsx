import { StrictMode, Suspense } from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import i18n, { initI18n } from './i18n'
import tr from './locales/tr.json'
import en from './locales/en.json'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { CookieConsent } from './components/CookieConsent'
import { WhatsAppButton } from './components/WhatsAppButton'
import { Home } from './pages/Home'
import { ProductsPage } from './pages/ProductsPage'
import { ProductPage } from './pages/ProductPage'
import { ServicesPage } from './pages/ServicesPage'
import { ServiceTopicPage } from './pages/ServiceTopicPage'
import { AboutPage } from './pages/AboutPage'
import { InsightsPage } from './pages/InsightsPage'
import { InsightPage } from './pages/InsightPage'
import { ContactPage } from './pages/ContactPage'
import { QuotePage } from './pages/QuotePage'
import { LegalPage } from './pages/LegalPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PanelPage } from './pages/PanelPage'
import { CardPage } from './pages/CardPage'
import { DEFAULT_SHARE_IMAGE, beginPrerenderMeta, consumePrerenderMeta } from './hooks/useDocumentMeta'
import { businessCards, contactEmail, contactPhone, insights, insightsByDate, legalPages, motto, products, productsForService, services } from './data/site'
import { cardPath, insightPath, routePath, legalPath, localizedPath, productPath, routes, serviceTopicPath } from './lib/routes'

// Ön render iki dili birden kullanır
void initI18n({ tr: { translation: tr }, en: { translation: en } }, 'tr')

const SITE_ORIGIN = 'https://tecktick.com'

export type PrerenderRouteInfo = {
  path: string
  lastmod?: string
  changefreq: 'weekly' | 'monthly' | 'yearly'
  priority: string
  hasHreflang?: boolean
  /** Arama motorlarına kapalı; sitemap'e girmez */
  noindex?: boolean
}

export function getPrerenderRoutes(): PrerenderRouteInfo[] {
  const mainRoutes: PrerenderRouteInfo[] = routes.filter((r) => r.key !== 'panel' && r.key !== 'serviceTopic' && r.key !== 'card').map((r) => ({
    path: r.path,
    changefreq: r.key === 'home' || r.key === 'products' || r.key === 'insights' ? 'weekly' : 'monthly',
    priority: r.key === 'home' ? '1.0' : r.key === 'services' || r.key === 'products' ? '0.9' : '0.8',
    hasHreflang: true,
  }))

  const productRoutes: PrerenderRouteInfo[] = products.map((p) => ({
    path: productPath(p.id),
    changefreq: 'monthly',
    priority: p.featured ? '0.8' : '0.7',
  }))

  const insightRoutes: PrerenderRouteInfo[] = insights.map((item) => ({
    path: insightPath(item.id),
    lastmod: item.date,
    changefreq: 'monthly',
    priority: item.featured ? '0.7' : '0.6',
  }))

  const legalRoutes: PrerenderRouteInfo[] = legalPages.map((page) => ({
    path: legalPath(page.id),
    lastmod: page.updated,
    changefreq: 'yearly',
    priority: '0.3',
  }))

  const topicRoutes: PrerenderRouteInfo[] = services.map((service) => ({
    path: serviceTopicPath(service.slug),
    changefreq: 'monthly',
    priority: '0.9',
  }))

  // Kartvizitler QR ile açıldığı için önceden basılır ama dizine eklenmez (noindex)
  const cardRoutes: PrerenderRouteInfo[] = businessCards.map((card) => ({
    path: cardPath(card.id),
    changefreq: 'yearly',
    priority: '0',
    noindex: true,
  }))

  const contentRoutes = [...mainRoutes, ...productRoutes, ...insightRoutes, ...legalRoutes, ...topicRoutes, ...cardRoutes]
  return [...contentRoutes, ...contentRoutes.map((route) => ({
    ...route,
    path: localizedPath(route.path, 'en'),
  })), {
    path: '/panel',
    changefreq: 'yearly',
    priority: '0',
    noindex: true,
  }]
}

export function renderRoute(url: string) {
  const language = url === '/en/' || url.startsWith('/en/') ? 'en' : 'tr'
  void i18n.changeLanguage(language)
  beginPrerenderMeta()

  const appHtml = renderToString(
    <StrictMode>
      {/* İstemcideki BrowserRouter ile aynı: İngilizce sayfaların bağlantıları /en/ ile başlar */}
      <MemoryRouter initialEntries={[url]} basename={language === 'en' ? '/en' : undefined}>
        {url === '/panel' ? <PanelPage /> : (
        <div className="site">
          <Header />
          <main>
            {/* İstemci sayfaları lazy yükler; aynı Suspense sınırı hydrate için gereklidir */}
            <Suspense fallback={<div className="route-loading" aria-hidden="true" />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:productId" element={<ProductPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:topicId" element={<ServiceTopicPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/insights/:insightId" element={<InsightPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/quote" element={<QuotePage />} />
              <Route path="/legal/:legalId" element={<LegalPage />} />
              <Route path="/card/:personId" element={<CardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            </Suspense>
          </main>
          <Footer />
          <WhatsAppButton />
          <CookieConsent />
        </div>
        )}
      </MemoryRouter>
    </StrictMode>,
  )

  const meta = consumePrerenderMeta()
  const siteName = i18n.t('meta.title')
  const fullTitle = meta.title ? `${meta.title} — ${siteName}` : i18n.t('meta.homeTitle')
  const description = meta.description ?? i18n.t('meta.description')
  const canonicalUrl = `${SITE_ORIGIN}${url}`
  const imageUrl = `${SITE_ORIGIN}${meta.image ?? DEFAULT_SHARE_IMAGE}`

  const articleSchema = meta.article
    ? JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: meta.article.title,
        description: meta.article.description,
        datePublished: meta.article.date,
        author: { '@type': 'Organization', name: 'Tecktick Labs' },
        publisher: { '@type': 'Organization', name: 'Tecktick Labs' },
        mainEntityOfPage: canonicalUrl,
      })
    : null

  // Sayfaya özel JSON-LD blokları; istemci aynı içerikle bulup yeniden eklemez
  const pageSchemas = (meta.schemas ?? []).map((schema) => JSON.stringify(schema))

  return {
    appHtml,
    fullTitle,
    description,
    canonicalUrl,
    imageUrl,
    articleSchema,
    pageSchemas,
  }
}

/**
 * Yapay zekâ arama araçları için /llms.txt. Derlemede veriden ve Türkçe
 * çeviriden üretilir; elle düzenlenmez, yeni ürün veya not kendiliğinden girer.
 */
export function getLlmsText(): string {
  const t = i18n.getFixedT('tr')
  const url = (path: string) => `${SITE_ORIGIN}${path}`
  const productLine = (product: (typeof products)[number]) => {
    const base = `products.items.${product.key}`
    const links = product.links.map((link) => link.url).join(' | ')
    const status = product.status === 'live' ? 'Yayında' : 'Geliştiriliyor'
    const caseText = product.detail?.hasCase
      ? ` Sonuç: ${t(`productPages.items.${product.key}.case.result`)}`
      : ''
    return `- **${t(`${base}.name`)}** (${status} — ${url(productPath(product.id))}${links ? ` | ${links}` : ''}): ${t(`${base}.description`)}${caseText}`
  }
  const insightText = (item: (typeof insights)[number], field: 'title' | 'excerpt') =>
    item.text ? item.text.tr[field] : t(`insights.items.${item.key}.${field}`)

  return [
    '# Tecktick Labs',
    '',
    `> ${t('meta.description')}`,
    '',
    `- Web: ${SITE_ORIGIN}`,
    `- E-posta: ${contactEmail}`,
    `- Telefon: ${contactPhone.display}`,
    `- Teklif formu: ${url(routePath('quote'))}`,
    `- Motto: ${motto}`,
    `- İngilizce sürüm: ${url('/en/')}`,
    '',
    `## Hizmetler (${url(routePath('services'))})`,
    '',
    ...services.flatMap((service) => [
      `### ${t(`serviceTopicsPage.items.${service.id}.title`)} (${url(serviceTopicPath(service.slug))})`,
      '',
      t(`serviceTopicsPage.items.${service.id}.description`),
      '',
      ...productsForService(service.id).map((product) =>
        `- ${t(`products.items.${product.key}.name`)}: ${url(productPath(product.id))}`),
      '',
    ]),
    `## Projeler (${url(routePath('products'))})`,
    '',
    ...products.map(productLine),
    '',
    `## Atölyeden: çalışma notları (${url(routePath('insights'))})`,
    '',
    ...insightsByDate.map((item) =>
      `- ${item.date} — [${insightText(item, 'title')}](${url(insightPath(item.id))}): ${insightText(item, 'excerpt')}`),
    '',
    '## Sayfalar',
    '',
    `- Hakkımızda: ${url(routePath('about'))}`,
    `- İletişim: ${url(routePath('contact'))}`,
    ...legalPages.map((page) => `- ${t(`legal.pages.${page.key}.title`)}: ${url(legalPath(page.id))}`),
    '',
  ].join('\n')
}
