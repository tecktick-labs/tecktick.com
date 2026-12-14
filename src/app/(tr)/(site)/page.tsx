import { Home, homeMetadata } from '@/views/Home'

export const generateMetadata = () => homeMetadata('tr')

export default function Page() {
  return <Home lang="tr" />
}
