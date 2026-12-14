import tr from '../locales/tr.json'
import en from '../locales/en.json'
import { lookup, type Language, type Messages } from './core'

/** Çeviri dosyalarının tamamı: yalnızca sunucuda (ön render) kullanılır */
export const allMessages: Record<Language, Messages> = { tr, en } as Record<Language, Messages>

/** Bölüm listesinden (ör. "nav", "productsPage.filters") küçük bir çeviri ağacı çıkarır */
export function pickMessages(language: Language, sections: readonly string[]): Messages {
  const source = allMessages[language]
  const result: Messages = {}
  for (const section of sections) {
    const value = lookup(source, section)
    if (value === undefined) throw new Error(`Çeviri bölümü bulunamadı: ${section}`)
    const parts = section.split('.')
    let node = result
    parts.slice(0, -1).forEach((part) => {
      node[part] ??= {}
      node = node[part] as Messages
    })
    node[parts.at(-1)!] = value as Messages
  }
  return result
}

