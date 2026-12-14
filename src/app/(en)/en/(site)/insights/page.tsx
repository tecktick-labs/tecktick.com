import { InsightsPage, insightsMetadata } from '@/views/InsightsPage'

export const generateMetadata = () => insightsMetadata('en')

export default function Page() {
  return <InsightsPage lang="en" />
}
