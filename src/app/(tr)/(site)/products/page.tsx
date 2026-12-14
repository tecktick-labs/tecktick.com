import { ProductsPage, productsMetadata } from '@/views/ProductsPage'

export const generateMetadata = () => productsMetadata('tr')

export default function Page() {
  return <ProductsPage lang="tr" />
}
