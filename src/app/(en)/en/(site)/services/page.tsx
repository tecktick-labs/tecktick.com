import { ServicesPage, servicesMetadata } from '@/views/ServicesPage'

export const generateMetadata = () => servicesMetadata('en')

export default function Page() {
  return <ServicesPage lang="en" />
}
