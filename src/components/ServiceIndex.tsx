import { ServiceIndexView } from './ServiceIndexView'
import { getTranslation } from '../i18n/server'
import { services } from '../data/site'
import { serviceTopicPath } from '../lib/routes'

/** Açılan satırdaki madde anahtarları: servicesPage.details.<id>.points.<key> */
const POINT_KEYS = ['p1', 'p2', 'p3'] as const

export function ServiceIndex() {
  const { t } = getTranslation()
  const rows = services.map((service) => ({
    id: service.id,
    to: serviceTopicPath(service.slug),
    title: t(`services.items.${service.id}.title`),
    description: t(`services.items.${service.id}.description`),
    tags: service.capabilityKeys.map((key) => t(`servicesPage.capabilities.${key}.title`)),
    text: t(`servicesPage.details.${service.id}.text`),
    points: POINT_KEYS.map((key) => t(`servicesPage.details.${service.id}.points.${key}`)),
  }))
  return <ServiceIndexView rows={rows} detailLink={t('servicesPage.detailLink')} />
}
