import { CardPage, cardMetadata, cardParams } from '@/views/CardPage'

type Props = { params: Promise<{ personId: string }> }

export const dynamicParams = false
export const generateStaticParams = cardParams

export async function generateMetadata({ params }: Props) {
  return cardMetadata('en', (await params).personId)
}

export default async function Page({ params }: Props) {
  return <CardPage lang="en" personId={(await params).personId} />
}
