import { PanelPage, panelMetadata } from '@/views/PanelPage'

export const generateMetadata = () => panelMetadata('tr')

export default function Page() {
  return <PanelPage lang="tr" />
}
