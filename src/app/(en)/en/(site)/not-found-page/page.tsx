import { NotFoundPage, notFoundMetadata } from '@/views/NotFoundPage'

export const generateMetadata = () => notFoundMetadata('en')

export default function Page() {
  return <NotFoundPage lang="en" />
}
