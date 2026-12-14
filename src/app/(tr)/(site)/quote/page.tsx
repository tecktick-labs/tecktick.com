import { QuotePage, quoteMetadata } from '@/views/QuotePage'

export const generateMetadata = () => quoteMetadata('tr')

export default function Page() {
  return <QuotePage lang="tr" />
}
