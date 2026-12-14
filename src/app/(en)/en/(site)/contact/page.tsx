import { ContactPage, contactMetadata } from '@/views/ContactPage'

export const generateMetadata = () => contactMetadata('en')

export default function Page() {
  return <ContactPage lang="en" />
}
