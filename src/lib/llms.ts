import { insightsByDate } from '../data/insights'
import { contactEmail, contactPhone, legalPages, motto, products, productsForService, services, type Product } from '../data/site'
import { getTranslation } from '../i18n/server'
import { insightMarkdown, insightText } from './insightText'
import { SITE_ORIGIN, absoluteUrl, insightPath, legalPath, productPath, routePath, serviceTopicPath } from './routes'

/**
 * Yapay zekâ arama araçları için /llms.txt (özet) ve /llms-full.txt (tam metin).
 * Derlemede veriden ve Türkçe çeviriden üretilir; elle düzenlenmez, yeni ürün
 * veya not kendiliğinden girer.
 */
const { t } = getTranslation('tr')
const url = (path: string) => absoluteUrl(path, 'tr')
const text = insightText(t, 'tr')
const QUESTIONS = ['q1', 'q2', 'q3', 'q4'] as const
const LISTS = ['scope', 'price'] as const
const LIST_ITEMS = ['i1', 'i2', 'i3', 'i4'] as const
const PARTS = ['problem', 'approach', 'delivery'] as const
const CASE_PARTS = ['problem', 'solution', 'result'] as const

function productLine(product: Product) {
  const base = `products.items.${product.key}`
  const links = product.links.map((link) => link.url).join(' | ')
  const status = product.status === 'live' ? t('common.live') : t('common.inDevelopment')
  const caseText = product.detail?.hasCase
    ? ` Sonuç: ${t(`productPages.items.${product.key}.case.result`)}`
    : ''
  return `- **${t(`${base}.name`)}** (${status} — ${url(productPath(product.id))}${links ? ` | ${links}` : ''}): ${t(`${base}.description`)}${caseText}`
}

function header() {
  return [
    '# Tecktick Labs',
    '',
    `> ${t('meta.description')}`,
    '',
    `- Web: ${SITE_ORIGIN}/`,
    `- E-posta: ${contactEmail}`,
    `- Telefon: ${contactPhone.display}`,
    `- Teklif formu: ${url(routePath('quote'))}`,
    `- Motto: ${motto}`,
    `- İngilizce sürüm: ${absoluteUrl('/', 'en')}`,
    `- Tam metin: ${SITE_ORIGIN}/llms-full.txt`,
    '',
  ]
}

export function getLlmsText(): string {
  return [
    ...header(),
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
      `- ${item.date} — [${text(item, 'title')}](${url(insightPath(item.id))}): ${text(item, 'excerpt')}`),
    '',
    '## Sayfalar',
    '',
    `- Hakkımızda: ${url(routePath('about'))}`,
    `- İletişim: ${url(routePath('contact'))}`,
    ...legalPages.map((page) => `- ${t(`legal.pages.${page.key}.title`)}: ${url(legalPath(page.id))}`),
    '',
  ].join('\n')
}

/** Hizmetlerin, projelerin ve notların tam metni: yapay zekâ aramaları alıntı yapabilsin */
export function getLlmsFullText(): string {
  return [
    ...header(),
    '## Hakkımızda',
    '',
    t('aboutPage.lead'),
    '',
    t('aboutPage.journeyText'),
    '',
    `## Hizmetler`,
    '',
    ...services.flatMap((service) => {
      const base = `serviceTopicsPage.items.${service.id}`
      return [
        `### ${t(`${base}.title`)}`,
        '',
        `Adres: ${url(serviceTopicPath(service.slug))}`,
        '',
        t(`${base}.lead`),
        '',
        ...PARTS.flatMap((part) => [`**${t(`${base}.parts.${part}.title`)}:** ${t(`${base}.parts.${part}.text`)}`, '']),
        ...LISTS.flatMap((list) => [
          `#### ${t(`serviceTopicsPage.${list}Title`)}`,
          '',
          ...LIST_ITEMS.map((item) => `- **${t(`${base}.${list}.${item}.title`)}:** ${t(`${base}.${list}.${item}.text`)}`),
          '',
        ]),
        '#### Sık sorulan sorular',
        '',
        ...QUESTIONS.flatMap((q) => [`**${t(`${base}.questions.${q}.title`)}**`, t(`${base}.questions.${q}.answer`), '']),
        ...(productsForService(service.id).length
          ? [`Bu alanda yapılan işler: ${productsForService(service.id).map((product) => t(`products.items.${product.key}.name`)).join(', ')}`, '']
          : []),
      ]
    }),
    '## Projeler',
    '',
    ...products.flatMap((product) => {
      const base = `productPages.items.${product.key}`
      return [
        `### ${t(`products.items.${product.key}.name`)}`,
        '',
        `${t(`products.items.${product.key}.category`)} — ${url(productPath(product.id))}`,
        '',
        t(`products.items.${product.key}.description`),
        '',
        t(`${base}.overview.p1`),
        '',
        t(`${base}.overview.p2`),
        '',
        ...(product.detail?.hasCase
          ? CASE_PARTS.map((part) => `- ${t(`productPages.caseLabels.${part}`)}: ${t(`${base}.case.${part}`)}`).concat('')
          : []),
      ]
    }),
    '## Atölyeden: çalışma notları',
    '',
    ...insightsByDate.flatMap((item) => [
      `### ${text(item, 'title')} (${item.date})`,
      '',
      url(insightPath(item.id)),
      '',
      insightMarkdown(item, 'tr') ??
        ['p1', 'p2', 'p3'].map((key) => t(`insights.items.${item.key}.body.${key}`)).join('\n\n'),
      '',
    ]),
  ].join('\n')
}
