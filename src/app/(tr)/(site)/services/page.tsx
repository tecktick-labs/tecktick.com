import { ServicesPage, servicesMetadata } from '@/views/ServicesPage'

export const generateMetadata = () => servicesMetadata('tr')

export default function Page() {
  return <ServicesPage lang="tr" />
}
