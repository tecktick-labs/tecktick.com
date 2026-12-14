import type { Metadata } from 'next'
import { getTranslation } from '../i18n/server'
import type { Language } from '../i18n/core'
import { SITE_ORIGIN, absoluteUrl } from './routes'

/** Varsayılan paylaşım görseli (1200x630); sayfa kendi görselini verebilir */
export const DEFAULT_SHARE_IMAGE = '/og-cover.png'

type PageMetaInput = {
  lang: Language
  /** Dilsiz yol: /products, /services/<slug> */
  path: string
  /** Verilmezse ana sayfa başlığı (meta.homeTitle) kullanılır */
  title?: string
  description?: string
  /** Kök göreli görsel yolu, örn. /blog/<id>/kapak.jpg */
  image?: string
  /** Arama motorlarına kapalı sayfa (kartvizit, panel) */
  noindex?: boolean
  type?: 'website' | 'article'
  publishedTime?: string
}

/**
 * Her sayfanın başlığı, açıklaması, paylaşım etiketleri, canonical adresi ve
 * dil alternatifleri. Sayfa yalnızca başlığını ve özetini verir.
 */
export function pageMetadata({
  lang, path, title, description, image, noindex, type = 'website', publishedTime,
}: PageMetaInput): Metadata {
  const { t } = getTranslation(lang)
  const fullTitle = title ? `${title} — ${t('meta.title')}` : t('meta.homeTitle')
  const text = description ?? t('meta.description')
  const url = absoluteUrl(path, lang)
  const imageUrl = SITE_ORIGIN + (image ?? DEFAULT_SHARE_IMAGE)

  return {
    title: { absolute: fullTitle },
    description: text,
    alternates: {
      canonical: url,
      languages: {
        tr: absoluteUrl(path, 'tr'),
        en: absoluteUrl(path, 'en'),
        'x-default': absoluteUrl(path, 'tr'),
      },
    },
    openGraph: {
      type,
      url,
      siteName: 'Tecktick Labs',
      title: fullTitle,
      description: text,
      locale: lang === 'en' ? 'en_US' : 'tr_TR',
      alternateLocale: lang === 'en' ? 'tr_TR' : 'en_US',
      images: [{ url: imageUrl, ...(image ? {} : { width: 1200, height: 630 }) }],
      ...(publishedTime && { publishedTime }),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: text,
      images: [imageUrl],
    },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
  }
}

/** Yapısal veri (JSON-LD). "</" dizisi betiği kapatmasın diye kaçırılır. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
