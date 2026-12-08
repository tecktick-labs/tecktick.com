import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import i18n, { initI18n } from './i18n'
import tr from './locales/tr.json'
import en from './locales/en.json'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { CookieConsent } from './components/CookieConsent'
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
import { businessCards, contactEmail, contactPhone, insights, insightsByDate, legalPages, motto, products, services, serviceTopics, smallWorks } from './data/site'
import { cardPath, insightPath, routePath, legalPath, localizedPath, productPath, routes, serviceTopicPath, stripLanguagePath } from './lib/routes'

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
    priority: p.featured || p.id === 'ai-asistan-platformu' ? '0.8' : '0.7',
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

  const topicRoutes: PrerenderRouteInfo[] = serviceTopics.map((topic) => ({
    path: serviceTopicPath(topic.id),
    changefreq: 'monthly',
    priority: '0.8',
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
  const language = url.startsWith('/en/') ? 'en' : 'tr'
  void i18n.changeLanguage(language)
  beginPrerenderMeta()

  const appHtml = renderToString(
    <StrictMode>
      <MemoryRouter initialEntries={[stripLanguagePath(url)]}>
        {url === '/panel' ? <PanelPage /> : (
        <div className="site">
          <Header />
          <main>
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
          </main>
          <Footer />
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

  return {
    appHtml,
    fullTitle,
    description,
    canonicalUrl,
    imageUrl,
    articleSchema,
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
    return `- **${t(`${base}.name`)}** (${status} — ${url(productPath(product.id))}${links ? ` | ${links}` : ''}): ${t(`${base}.description`)}`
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
    ...services.map((service) =>
      `- **${t(`services.items.${service.id}.title`)}**: ${t(`services.items.${service.id}.description`)}`),
    ...serviceTopics.map((topic) =>
      `- **${t(`serviceTopicsPage.items.${topic.key}.title`)}** (${url(serviceTopicPath(topic.id))}): ${t(`serviceTopicsPage.items.${topic.key}.description`)}`),
    '',
    `## Ürünler (${url(routePath('products'))})`,
    '',
    ...products.map(productLine),
    '',
    '## Diğer projelerimiz',
    '',
    ...smallWorks.map((work) =>
      `- **${t(`products.smallWorks.items.${work.key}.name`)}** (${work.url}): ${t(`products.smallWorks.items.${work.key}.description`)}`),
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
