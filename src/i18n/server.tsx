import { cache, type ReactNode } from 'react'
import { createT, type Language } from './core'
import { allMessages, pickMessages } from './messages'
import { MessagesProvider } from './client'

/**
 * Sunucu bileşenleri için dil. Her sayfa ve kök yerleşim kendi dilini
 * setRequestLang ile bildirir; alt bileşenler getTranslation() ile okur.
 * React cache() her ön render için ayrı bir kap verir.
 */
const langStore = cache(() => ({ lang: 'tr' as Language }))

export function setRequestLang(lang: Language) {
  langStore().lang = lang
}

export function getLang(): Language {
  return langStore().lang
}

const tCache = cache((lang: Language) => createT(allMessages[lang], lang))

export function getTranslation(lang: Language = getLang()) {
  return { t: tCache(lang), lang }
}

/**
 * İstemci bileşenlerine yalnızca istenen çeviri bölümlerini verir.
 * Örnek: <ClientMessages sections={['contact', 'whatsapp']}>…</ClientMessages>
 */
export function ClientMessages({ sections, children }: { sections: readonly string[]; children: ReactNode }) {
  const lang = getLang()
  return <MessagesProvider lang={lang} messages={pickMessages(lang, sections)}>{children}</MessagesProvider>
}
