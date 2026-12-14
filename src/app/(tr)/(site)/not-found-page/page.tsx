import { NotFoundPage, notFoundMetadata } from '@/views/NotFoundPage'

export const generateMetadata = () => notFoundMetadata('tr')

export default function Page() {
  return <NotFoundPage lang="tr" />
}
