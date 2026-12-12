import { StrictMode, Suspense, lazy, useEffect } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { useTranslation } from 'react-i18next'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { CookieConsent } from './components/CookieConsent'
import { WhatsAppButton } from './components/WhatsAppButton'
import { Home } from './pages/Home'
import { localizedPath, routePath, stripLanguagePath } from './lib/routes'
import { LANGUAGE_STORAGE_KEY, initI18n, loadMessages } from './i18n'
import './lib/analytics'
import './styles.css'

/**
 * Ana sayfa dışındaki sayfalar ayrı paketlere bölünür.
 * Sayfa sayısı arttıkça ilk yükleme boyutu sabit kalır. Açılan sayfanın
 * paketi, dil dosyasıyla aynı anda indirilmeye başlar (preloadPage).
 */
const pageLoaders = {
  products: () => import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })),
  product: () => import('./pages/ProductPage').then((m) => ({ default: m.ProductPage })),
  services: () => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })),
  service: () => import('./pages/ServiceTopicPage').then((m) => ({ default: m.ServiceTopicPage })),
  about: () => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
  insights: () => import('./pages/InsightsPage').then((m) => ({ default: m.InsightsPage })),
  insight: () => import('./pages/InsightPage').then((m) => ({ default: m.InsightPage })),
  contact: () => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
  quote: () => import('./pages/QuotePage').then((m) => ({ default: m.QuotePage })),
  legal: () => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })),
  card: () => import('./pages/CardPage').then((m) => ({ default: m.CardPage })),
  notFound: () => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
  panel: () => import('./pages/PanelPage').then((m) => ({ default: m.PanelPage })),
}

const ProductsPage = lazy(pageLoaders.products)
const ProductPage = lazy(pageLoaders.product)
const ServicesPage = lazy(pageLoaders.services)
const ServiceTopicPage = lazy(pageLoaders.service)
const AboutPage = lazy(pageLoaders.about)
const InsightsPage = lazy(pageLoaders.insights)
const InsightPage = lazy(pageLoaders.insight)
const ContactPage = lazy(pageLoaders.contact)
const QuotePage = lazy(pageLoaders.quote)
const LegalPage = lazy(pageLoaders.legal)
const CardPage = lazy(pageLoaders.card)
const NotFoundPage = lazy(pageLoaders.notFound)
const PanelPage = lazy(pageLoaders.panel)

/** Adresin sayfa paketini erkenden indirir; ana sayfa zaten ana pakettedir. */
function preloadPage(pathname: string): Promise<unknown> {
  const [first, second] = pathname.split('/').filter(Boolean)
  const loader =
    first === undefined ? null
    : first === 'products' ? (second ? pageLoaders.product : pageLoaders.products)
    : first === 'services' ? (second ? pageLoaders.service : pageLoaders.services)
    : first === 'insights' ? (second ? pageLoaders.insight : pageLoaders.insights)
    : first in pageLoaders ? pageLoaders[first as keyof typeof pageLoaders]
    : pageLoaders.notFound
  return loader ? loader().catch(() => undefined) : Promise.resolve()
}

/** Dil değişince <html lang> ve site geneli başlık güncellenir. */
function useLanguageSync() {
  const { t, i18n } = useTranslation()
  const language = i18n.resolvedLanguage ?? i18n.language

  useEffect(() => {
    document.documentElement.lang = language
  }, [language, t])
}

/** Her sayfa geçişinde içerik baştan başlar. */
function ScrollManager() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 })
  }, [pathname])

  return null
}

function App() {
  useLanguageSync()
  const { pathname } = useLocation()

  useEffect(() => {
    if (window.location.pathname !== routePath('panel') &&
      /^#(?:invite_token|access_token|recovery_token)=/.test(window.location.hash)) {
      window.location.replace(`${routePath('panel')}${window.location.hash}`)
    }
  }, [])

  if (pathname === routePath('panel')) {
    return <Suspense fallback={<div className="route-loading" aria-hidden="true" />}><PanelPage /></Suspense>
  }

  return (
    <div className="site">
      <ScrollManager />
      <Header />
      <main>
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
  )
}

const pageUrl = new URL(window.location.href)
const requestedLanguage = pageUrl.searchParams.get('lng')
const storedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY)
const isEnglishUrl = /^\/en(?:\/|$)/.test(pageUrl.pathname)
const desiredLanguage = requestedLanguage === 'en' || requestedLanguage === 'tr'
  ? requestedLanguage
  : storedLanguage === 'en' || storedLanguage === 'tr' ? storedLanguage
  // İlk ziyarette adresin dili geçerlidir; /en/ bağlantısı Türkçeye atılmaz
  : isEnglishUrl ? 'en' : 'tr'

if (pageUrl.pathname !== routePath('panel') &&
  ((desiredLanguage === 'en' && !isEnglishUrl) || (desiredLanguage === 'tr' && isEnglishUrl) || requestedLanguage)) {
  pageUrl.searchParams.delete('lng')
  const target = localizedPath(pageUrl.pathname, desiredLanguage)
  window.location.replace(`${target}${pageUrl.search}${pageUrl.hash}`)
} else {
  // Yalnızca adresin dili indirilir; diğer dil hiç yüklenmez.
  const language = isEnglishUrl ? 'en' : 'tr'
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
  const isPanel = pageUrl.pathname === routePath('panel')
  const app = (
    <StrictMode>
      <BrowserRouter basename={isEnglishUrl ? '/en' : undefined}>
        <App />
      </BrowserRouter>
    </StrictMode>
  )
  const container = document.getElementById('root')!
  void Promise.all([
    loadMessages(language).then((translation) => initI18n({ [language]: { translation } }, language)),
    preloadPage(stripLanguagePath(pageUrl.pathname)),
  ]).then(() => {
    // Sayfalar derlemede HTML olarak basılır; React bu HTML'i baştan çizmez,
    // üzerine bağlanır. Panel ön render edilmediği için sıfırdan çizilir.
    if (isPanel || !container.firstElementChild) createRoot(container).render(app)
    else hydrateRoot(container, app)
  })
}
