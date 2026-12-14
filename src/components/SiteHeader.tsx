import { Header, type MenuKey, type SubItem } from './Header'
import { getTranslation } from '../i18n/server'
import { navProducts, services } from '../data/site'
import { productPath, serviceTopicPath } from '../lib/routes'

/** Menü panellerinin metinlerini sunucuda hazırlar ve üst bara verir. */
export function SiteHeader() {
  const { t } = getTranslation()

  // Hizmetler beş hizmet sayfasını, Projeler seçili işlerin kendi sayfalarını açar
  const submenus: Record<MenuKey, SubItem[]> = {
    services: services.map((service) => ({
      key: service.id,
      to: serviceTopicPath(service.slug),
      icon: service.icon,
      label: t(`services.items.${service.id}.title`),
      text: t(`services.items.${service.id}.description`),
    })),
    products: navProducts.map((product) => ({
      key: product.id,
      to: productPath(product.id),
      product: { icon: product.icon, iconTheme: product.iconTheme },
      label: t(`products.items.${product.key}.name`),
      text: t(`products.items.${product.key}.tagline`),
    })),
  }

  return <Header submenus={submenus} />
}
