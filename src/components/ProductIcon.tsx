import { FallbackImage } from './FallbackImage'
import type { Product } from '../data/site'

type Props = {
  product: Pick<Product, 'icon' | 'iconTheme'>
  size?: 'default' | 'large'
}

/** Görsel yoksa ya da yüklenemezse yer tutucuya düşer. */
export function ProductIcon({ product, size = 'default' }: Props) {
  const classes = [
    'product-icon',
    `icon-${product.iconTheme ?? 'light'}`,
    size === 'large' ? 'is-large' : '',
  ]
    .filter(Boolean)
    .join(' ')

  if (!product.icon) return <span className={`${classes} mock-image`} />
  return <FallbackImage className={classes} src={product.icon} fallbackClassName={`${classes} mock-image`} />
}
