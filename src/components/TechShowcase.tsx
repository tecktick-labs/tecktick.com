import { TechShowcaseView, type ShowcaseItem } from './TechShowcaseView'
import { getTranslation } from '../i18n/server'
import { productsForService, services } from '../data/site'
import { serviceTopicPath } from '../lib/routes'

const STEP_KEYS = ['s1', 's2', 's3'] as const
/** Terminalde gösterilen örnek iş sayısı */
const WORK_LIMIT = 3

/** Ana sayfadaki teknik vitrin; metinler sunucuda hazırlanır. */
export function TechShowcase() {
  const { t } = getTranslation()
  const items: ShowcaseItem[] = services.map((service) => {
    const base = `techShowcase.items.${service.id}`
    return {
      id: service.id,
      icon: service.icon,
      to: serviceTopicPath(service.slug),
      title: t(`services.items.${service.id}.title`),
      command: t(`${base}.command`),
      steps: STEP_KEYS.map((key) => t(`${base}.steps.${key}`)),
      works: productsForService(service.id)
        .slice(0, WORK_LIMIT)
        .map((product) => t(`products.items.${product.key}.name`)),
    }
  })

  return (
    <TechShowcaseView
      items={items}
      labels={{
        kicker: t('techShowcase.kicker'),
        title: t('techShowcase.title'),
        file: t('techShowcase.file'),
        live: t('techShowcase.live'),
        open: t('techShowcase.open'),
      }}
    />
  )
}
