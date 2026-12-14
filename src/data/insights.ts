import { markdownInsights } from './insightPosts'
import type { Insight } from './site'

/**
 * Çalışma notlarının tam listesi. Markdown notlar dosya sisteminden okunduğu
 * için bu modül yalnızca sunucuda (derlemede) kullanılır; istemci bileşenlerine
 * notların hazır metni prop olarak verilir.
 */
const legacyInsights: Insight[] = [
  {
    id: 'kurumsal-ai-asistan-platformu',
    key: 'aiAgentPlatform',
    project: 'aiPlatform',
    platform: 'ai',
    date: '2026-10-24',
  },
  {
    id: 'anlik-eleman-isveren-paneli',
    key: 'aePanel',
    project: 'anlikEleman',
    platform: 'panel',
    date: '2026-09-12',
    featured: true,
  },
  {
    id: 'anlik-eleman-mobil',
    key: 'aeMobile',
    project: 'anlikEleman',
    platform: 'mobile',
    date: '2026-09-08',
  },
  {
    id: 'anlik-eleman-web',
    key: 'aeWeb',
    project: 'anlikEleman',
    platform: 'web',
    date: '2026-09-02',
  },
  {
    id: 'calisma-ritmimiz',
    key: 'process',
    project: 'studio',
    platform: 'studio',
    date: '2026-08-14',
  },
]

export const insights: Insight[] = [...legacyInsights, ...markdownInsights]

export function findInsight(id: string | undefined): Insight | undefined {
  return insights.find((item) => item.id === id)
}

/** Ana sayfadaki güncelleme satırı sayısı */
const HOME_INSIGHT_LIMIT = 3

/** Tüm notlar tarihe göre, en yeni üstte */
export const insightsByDate = [...insights].sort((a, b) => b.date.localeCompare(a.date))

/** Ana sayfada son üç güncelleme; seçim yalnızca tarihe göredir */
export const homeInsights = insightsByDate.slice(0, HOME_INSIGHT_LIMIT)
