import { AboutPage, aboutMetadata } from '@/views/AboutPage'

export const generateMetadata = () => aboutMetadata('en')

export default function Page() {
  return <AboutPage lang="en" />
}
