import type { MetadataRoute } from 'next'
import { insights } from '../data/insights'
import { legalPages, products, services } from '../data/site'
import { absoluteUrl, insightPath, legalPath, productPath, routes, serviceTopicPath } from './routes'

type Entry = {
  path: string
  lastModified?: string
  changeFrequency: 'weekly' | 'monthly' | 'yearly'
  priority: number
}

/**
 * Sitemap: her sayfa iki dilde, hreflang alternatifleriyle. Kartvizit ve
 * panel arama motorlarına kapalı olduğu için girmez. Yeni ürün, hizmet, not
 * veya yasal metin kendiliğinden eklenir.
 */
export function getSitemapEntries(): MetadataRoute.Sitemap {
  const main: Entry[] = routes
    .filter((route) => route.inNav || route.inFooter)
    .map((route) => ({
      path: route.path,
      changeFrequency: ['home', 'products', 'insights'].includes(route.key) ? 'weekly' : 'monthly',
      priority: route.key === 'home' ? 1 : route.key === 'services' || route.key === 'products' ? 0.9 : 0.8,
    }))

  const entries: Entry[] = [
    ...main,
    ...services.map((service): Entry => ({ path: serviceTopicPath(service.slug), changeFrequency: 'monthly', priority: 0.9 })),
    ...products.map((product): Entry => ({ path: productPath(product.id), changeFrequency: 'monthly', priority: product.featured ? 0.8 : 0.7 })),
    ...insights.map((item): Entry => ({ path: insightPath(item.id), lastModified: item.date, changeFrequency: 'monthly', priority: item.featured ? 0.7 : 0.6 })),
    ...legalPages.map((page): Entry => ({ path: legalPath(page.id), lastModified: page.updated, changeFrequency: 'yearly', priority: 0.3 })),
  ]

  return entries.flatMap((entry) => (['tr', 'en'] as const).map((lang) => ({
    url: absoluteUrl(entry.path, lang),
    ...(entry.lastModified && { lastModified: entry.lastModified }),
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
    alternates: {
      languages: {
        tr: absoluteUrl(entry.path, 'tr'),
        en: absoluteUrl(entry.path, 'en'),
        'x-default': absoluteUrl(entry.path, 'tr'),
      },
    },
  })))
}
