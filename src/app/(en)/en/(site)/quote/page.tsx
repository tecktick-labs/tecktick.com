import { QuotePage, quoteMetadata } from '@/views/QuotePage'

export const generateMetadata = () => quoteMetadata('en')

export default function Page() {
  return <QuotePage lang="en" />
}
