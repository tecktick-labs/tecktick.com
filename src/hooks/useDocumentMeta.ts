import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { localizedPath, stripLanguagePath } from '../lib/routes'

/** Varsayılan paylaşım görseli (1200x630); sayfa kendi görselini verebilir */
export const DEFAULT_SHARE_IMAGE = '/og-cover.png'

export type PrerenderMeta = {
  title?: string
  description?: string
  /** Kök göreli görsel yolu, örn. /blog/<id>/kapak.jpg */
  image?: string
  article?: {
    title: string
    description: string
    date: string
  }
  /** Sayfaya özel JSON-LD blokları (SSS, hizmet, vaka) */
  schemas?: object[]
}

let activePrerenderMeta: PrerenderMeta | null = null

export function beginPrerenderMeta() {
  activePrerenderMeta = {}
}

export function consumePrerenderMeta(): PrerenderMeta {
  const result = activePrerenderMeta ?? {}
  activePrerenderMeta = null
  return result
}

function setMeta(selector: string, attribute: string, value: string) {
  const element = document.querySelector(selector)
  element?.setAttribute(attribute, value)
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang]):not([type])`
  let link = document.querySelector(selector)
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', rel)
    if (hreflang) link.setAttribute('hreflang', hreflang)
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

/**
 * Sekme başlığı, açıklama, paylaşım etiketleri ve canonical adres.
 * Her sayfa yalnızca başlığını ve özetini verir; geri kalanı burada kurulur.
 */
export function useDocumentMeta(title?: string, description?: string, image?: string) {
  const { t, i18n } = useTranslation()
  const language = i18n.resolvedLanguage ?? i18n.language

  if (activePrerenderMeta) {
    activePrerenderMeta.title = title
    activePrerenderMeta.description = description
    activePrerenderMeta.image = image
  }

  useEffect(() => {
    const siteName = t('meta.title')
    // Başlık vermeyen tek sayfa ana sayfadır; arama sonucunda ne yaptığımızı anlatır
    const fullTitle = title ? `${title} — ${siteName}` : t('meta.homeTitle')
    const text = description ?? t('meta.description')
    const canonicalUrl = window.location.origin + window.location.pathname
    const basePath = stripLanguagePath(window.location.pathname)
    const turkishUrl = window.location.origin + localizedPath(basePath, 'tr')
    const englishUrl = window.location.origin + localizedPath(basePath, 'en')

    document.title = fullTitle
    document.documentElement.lang = language
    setMeta('meta[name="description"]', 'content', text)
    setMeta('meta[property="og:title"]', 'content', fullTitle)
    setMeta('meta[property="og:description"]', 'content', text)
    setMeta('meta[property="og:url"]', 'content', canonicalUrl)
    setMeta('meta[property="og:locale"]', 'content', language === 'en' ? 'en_US' : 'tr_TR')
    setMeta('meta[name="twitter:title"]', 'content', fullTitle)
    setMeta('meta[name="twitter:description"]', 'content', text)
    const imageUrl = window.location.origin + (image ?? DEFAULT_SHARE_IMAGE)
    setMeta('meta[property="og:image"]', 'content', imageUrl)
    setMeta('meta[name="twitter:image"]', 'content', imageUrl)
    setLink('canonical', canonicalUrl)
    setLink('alternate', turkishUrl, 'tr')
    setLink('alternate', englishUrl, 'en')
    setLink('alternate', turkishUrl, 'x-default')

    return () => {
      document.title = siteName
      setMeta('meta[name="description"]', 'content', t('meta.description'))
    }
  }, [title, description, image, language, t])
}

/**
 * Haber sayfaları için Article yapısal verisi.
 * Arama motorlarının yazıyı tarih ve yazarıyla tanımasını sağlar.
 */
export function useArticleSchema(article?: {
  title: string
  description: string
  date: string
}) {
  if (activePrerenderMeta && article) {
    activePrerenderMeta.article = article
  }

  useEffect(() => {
    if (!article) return
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.description,
      datePublished: article.date,
      author: { '@type': 'Organization', name: 'Tecktick Labs' },
      publisher: { '@type': 'Organization', name: 'Tecktick Labs' },
      mainEntityOfPage: window.location.href,
    })
    document.head.appendChild(script)
    return () => {
      script.remove()
    }
  }, [article?.title, article?.description, article?.date])
}

/**
 * Sayfaya özel yapısal veri (JSON-LD): SSS, hizmet, vaka çalışması.
 * Ön render bu blokları HTML'e yazar; tarayıcıda sayfa değişince kaldırılır.
 * `data` kararlı olmalıdır (useMemo veya sabit), her çizimde yeniden kurulmaz.
 */
export function useStructuredData(data: object | null) {
  if (activePrerenderMeta && data) {
    activePrerenderMeta.schemas = [...(activePrerenderMeta.schemas ?? []), data]
  }

  const json = data ? JSON.stringify(data) : null
  useEffect(() => {
    if (!json) return
    // Ön render edilen aynı blok varsa yenisi eklenmez
    const existing = [...document.querySelectorAll('script[type="application/ld+json"][data-page]')]
      .find((script) => script.textContent === json)
    const script = existing ?? document.createElement('script')
    if (!existing) {
      script.setAttribute('type', 'application/ld+json')
      script.setAttribute('data-page', '')
      script.textContent = json
      document.head.appendChild(script)
    }
    return () => {
      script.remove()
    }
  }, [json])
}
