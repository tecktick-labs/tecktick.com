import { AboutPage, aboutMetadata } from '@/views/AboutPage'

export const generateMetadata = () => aboutMetadata('tr')

export default function Page() {
  return <AboutPage lang="tr" />
}
