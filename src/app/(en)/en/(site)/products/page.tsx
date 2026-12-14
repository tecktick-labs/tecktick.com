import { ProductsPage, productsMetadata } from '@/views/ProductsPage'

export const generateMetadata = () => productsMetadata('en')

export default function Page() {
  return <ProductsPage lang="en" />
}
