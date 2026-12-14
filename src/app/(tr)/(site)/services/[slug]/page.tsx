import { ServiceTopicPage, serviceTopicMetadata, serviceTopicParams } from '@/views/ServiceTopicPage'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = serviceTopicParams

export async function generateMetadata({ params }: Props) {
  return serviceTopicMetadata('tr', (await params).slug)
}

export default async function Page({ params }: Props) {
  return <ServiceTopicPage lang="tr" slug={(await params).slug} />
}
