import { ContactPage, contactMetadata } from '@/views/ContactPage'

export const generateMetadata = () => contactMetadata('tr')

export default function Page() {
  return <ContactPage lang="tr" />
}
