import { InsightsPage, insightsMetadata } from '@/views/InsightsPage'

export const generateMetadata = () => insightsMetadata('tr')

export default function Page() {
  return <InsightsPage lang="tr" />
}
