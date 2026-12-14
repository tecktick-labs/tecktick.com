import { InsightPage, insightMetadata, insightParams } from '@/views/InsightPage'

type Props = { params: Promise<{ insightId: string }> }

export const dynamicParams = false
export const generateStaticParams = insightParams

export async function generateMetadata({ params }: Props) {
  return insightMetadata('en', (await params).insightId)
}

export default async function Page({ params }: Props) {
  return <InsightPage lang="en" insightId={(await params).insightId} />
}
