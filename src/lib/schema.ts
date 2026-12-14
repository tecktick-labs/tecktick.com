import { businessCards, capabilities, contactEmail, contactPhone, services } from '../data/site'
import type { Language, TFunction } from '../i18n/core'
import { SITE_ORIGIN, absoluteUrl, routePath, serviceTopicPath } from './routes'

/**
 * Site geneli yapısal veri: kuruluş, kurucu ve web sitesi. Her sayfanın
 * HTML'ine sayfanın dilinde yazılır. Arama motorları ve yapay zekâ
 * aramaları şirketi bu bloktan tanır.
 */
export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`
export const FOUNDER_ID = `${SITE_ORIGIN}/#founder`
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`

export function siteSchema(t: TFunction, lang: Language) {
  const founder = businessCards[0]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'ProfessionalService'],
        '@id': ORGANIZATION_ID,
        name: 'Tecktick Labs',
        slogan: t('footer.title').replace(/\n/g, ' '),
        description: t('meta.description'),
        foundingDate: '2026',
        url: absoluteUrl('/', lang),
        logo: `${SITE_ORIGIN}/icon-512.png`,
        image: `${SITE_ORIGIN}/og-cover.png`,
        email: contactEmail,
        telephone: contactPhone.href.replace('tel:', ''),
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'İstanbul',
          addressRegion: 'İstanbul',
          addressCountry: 'TR',
        },
        areaServed: [
          { '@type': 'Country', name: 'Türkiye' },
          { '@type': 'City', name: 'İstanbul' },
        ],
        knowsLanguage: ['tr', 'en'],
        founder: { '@id': FOUNDER_ID },
        sameAs: ['https://github.com/tecktick-labs'],
        knowsAbout: [
          ...services.map((service) => t(`serviceTopicsPage.items.${service.id}.title`)),
          ...capabilities.map((item) => t(`servicesPage.capabilities.${item.key}.title`)),
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'sales',
          email: contactEmail,
          telephone: contactPhone.href.replace('tel:', ''),
          availableLanguage: ['Turkish', 'English'],
          url: absoluteUrl(routePath('contact'), lang),
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: t('servicesPage.title'),
          itemListElement: services.map((service) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              '@id': `${absoluteUrl(serviceTopicPath(service.slug), lang)}#service`,
              name: t(`serviceTopicsPage.items.${service.id}.title`),
              description: t(`serviceTopicsPage.items.${service.id}.description`),
              url: absoluteUrl(serviceTopicPath(service.slug), lang),
            },
          })),
        },
      },
      {
        '@type': 'Person',
        '@id': FOUNDER_ID,
        name: founder.name,
        jobTitle: t(`card.people.${founder.key}.role`),
        worksFor: { '@id': ORGANIZATION_ID },
        url: absoluteUrl(routePath('about'), lang),
        sameAs: ['https://github.com/hakandrsn'],
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: absoluteUrl('/', lang),
        name: 'Tecktick Labs',
        inLanguage: lang,
        publisher: { '@id': ORGANIZATION_ID },
      },
    ],
  }
}

/** Kırıntı navigasyonunun yapısal verisi (BreadcrumbList) */
export function breadcrumbSchema(items: { label: string; to?: string }[], lang: Language, currentPath: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: absoluteUrl(item.to ?? currentPath, lang),
    })),
  }
}
