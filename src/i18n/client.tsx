'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { createT, mergeMessages, type Language, type Messages } from './core'

type Value = { lang: Language; messages: Messages }

const MessagesContext = createContext<Value>({ lang: 'tr', messages: {} })

/** İç içe kullanılabilir: alt sağlayıcı üsttekinin bölümlerine ekleme yapar. */
export function MessagesProvider({ lang, messages, children }: Value & { children: ReactNode }) {
  const parent = useContext(MessagesContext)
  const value = useMemo(
    () => ({ lang, messages: parent.lang === lang ? mergeMessages(parent.messages, messages) : messages }),
    [lang, messages, parent],
  )
  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>
}

export function useLang(): Language {
  return useContext(MessagesContext).lang
}

/** İstemci bileşenlerinde çeviri: const { t, lang } = useTranslation() */
export function useTranslation() {
  const { lang, messages } = useContext(MessagesContext)
  const t = useMemo(() => createT(messages, lang), [messages, lang])
  return { t, lang }
}
