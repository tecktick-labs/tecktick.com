import { StrictMode, Suspense, lazy, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { useTranslation } from 'react-i18next'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { CookieConsent } from './components/CookieConsent'
import { Home } from './pages/Home'
import { localizedPath, routePath } from './lib/routes'
import { LANGUAGE_STORAGE_KEY, initI18n, loadMessages } from './i18n'
import './lib/analytics'
import './styles.css'

/**
 * Ana sayfa dışındaki sayfalar ayrı paketlere bölünür.
 * Sayfa sayısı arttıkça ilk yükleme boyutu sabit kalır.
 */
const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })),
)
const ProductPage = lazy(() =>
  import('./pages/ProductPage').then((m) => ({ default: m.ProductPage })),
)
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })),
)
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
)
const InsightsPage = lazy(() =>
  import('./pages/InsightsPage').then((m) => ({ default: m.InsightsPage })),
)
const InsightPage = lazy(() =>
  import('./pages/InsightPage').then((m) => ({ default: m.InsightPage })),
)
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
)
const LegalPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })),
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)
const PanelPage = lazy(() =>
  import('./pages/PanelPage').then((m) => ({ default: m.PanelPage })),
)
const QuotePage = lazy(() =>
  import('./pages/QuotePage').then((m) => ({ default: m.QuotePage })),
)
const CardPage = lazy(() =>
  import('./pages/CardPage').then((m) => ({ default: m.CardPage })),
)
const ServiceTopicPage = lazy(() =>
  import('./pages/ServiceTopicPage').then((m) => ({ default: m.ServiceTopicPage })),
)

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
  void loadMessages(language)
    .then((translation) => initI18n({ [language]: { translation } }, language))
    .then(() => {
      ReactDOM.createRoot(document.getElementById('root')!).render(
        <StrictMode>
          <BrowserRouter basename={isEnglishUrl ? '/en' : undefined}>
            <App />
          </BrowserRouter>
        </StrictMode>,
      )
    })
}
