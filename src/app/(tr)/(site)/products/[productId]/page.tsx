import { ProductPage, productMetadata, productParams } from '@/views/ProductPage'

type Props = { params: Promise<{ productId: string }> }

export const dynamicParams = false
export const generateStaticParams = productParams

export async function generateMetadata({ params }: Props) {
  return productMetadata('tr', (await params).productId)
}

export default async function Page({ params }: Props) {
  return <ProductPage lang="tr" productId={(await params).productId} />
}
