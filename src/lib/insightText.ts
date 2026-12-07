import { useTranslation } from 'react-i18next'
import type { Insight } from '../data/site'
import type { InsightText } from '../data/insightPosts'

type Field = 'tag' | 'status' | 'title' | 'excerpt'

/**
 * Notun metnini verir: Markdown notlarda dosyadan, eski notlarda
 * locales/insights.items.<key> altından.
 */
export function useInsightText() {
  const { t, i18n } = useTranslation()
  const language = (i18n.resolvedLanguage ?? i18n.language) === 'en' ? 'en' : 'tr'
  return (item: Insight, field: Field): string =>
    item.text ? item.text[language][field] : t(`insights.items.${item.key}.${field}`)
}

export function insightMarkdown(item: Insight, language: string): InsightText['body'] | null {
  return item.text ? item.text[language === 'en' ? 'en' : 'tr'].body : null
}
