import { notFound } from 'next/navigation'
import { BusinessCardView } from '../components/BusinessCardView'
import { businessCards, findBusinessCard } from '../data/site'
import type { Language } from '../i18n/core'
import { ClientMessages, getTranslation, setRequestLang } from '../i18n/server'
import { cardPath } from '../lib/routes'
import { pageMetadata } from '../lib/seo'

export const cardParams = () => businessCards.map((card) => ({ personId: card.id }))

/** Kartvizitler QR ile açılır; basılır ama arama motorlarına kapalıdır (noindex) */
export const cardMetadata = (lang: Language, id: string) => {
  const card = findBusinessCard(id)
  if (!card) return {}
  const { t } = getTranslation(lang)
  return pageMetadata({
    lang,
    path: cardPath(card.id),
    title: card.name,
    description: t('card.metaDescription', { name: card.name }),
    noindex: true,
  })
}

export function CardPage({ lang, personId }: { lang: Language; personId: string }) {
  setRequestLang(lang)
  const card = findBusinessCard(personId)
  if (!card) notFound()

  return (
    <ClientMessages sections={['card']}>
      <BusinessCardView card={card} />
    </ClientMessages>
  )
}
