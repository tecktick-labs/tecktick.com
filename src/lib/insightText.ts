import type { Insight } from '../data/site'
import type { InsightText } from '../data/insightPosts'
import type { Language, TFunction } from '../i18n/core'

type Field = 'tag' | 'status' | 'title' | 'excerpt'

/**
 * Notun metnini verir: Markdown notlarda dosyadan, eski notlarda
 * locales/insights.items.<key> altından.
 */
export function insightText(t: TFunction, lang: Language) {
  return (item: Insight, field: Field): string =>
    item.text ? item.text[lang][field] : t(`insights.items.${item.key}.${field}`)
}

export function insightMarkdown(item: Insight, language: Language): InsightText['body'] | null {
  return item.text ? item.text[language].body : null
}
