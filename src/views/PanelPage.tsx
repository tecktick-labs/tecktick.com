import { PanelApp } from '../components/PanelApp'
import type { Language } from '../i18n/core'
import { ClientMessages, getTranslation, setRequestLang } from '../i18n/server'
import { routePath } from '../lib/routes'
import { pageMetadata } from '../lib/seo'

export const panelMetadata = (lang: Language) => {
  const { t } = getTranslation(lang)
  return pageMetadata({ lang, path: routePath('panel'), title: t('panel.title'), description: t('panel.description'), noindex: true })
}

/** Panel sitenin üst bar ve alt bilgisi olmadan, tek başına açılır */
export function PanelPage({ lang }: { lang: Language }) {
  setRequestLang(lang)
  return (
    <ClientMessages sections={['panel', 'language']}>
      <PanelApp />
    </ClientMessages>
  )
}
