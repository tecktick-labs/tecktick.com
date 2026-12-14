import { LegalPage, legalMetadata, legalParams } from '@/views/LegalPage'

type Props = { params: Promise<{ legalId: string }> }

export const dynamicParams = false
export const generateStaticParams = legalParams

export async function generateMetadata({ params }: Props) {
  return legalMetadata('en', (await params).legalId)
}

export default async function Page({ params }: Props) {
  return <LegalPage lang="en" legalId={(await params).legalId} />
}
