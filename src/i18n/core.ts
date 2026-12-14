/**
 * Tek çeviri kaynağı: src/locales/*.json
 * Arayüzde görünen hiçbir metin bileşenlerin içine yazılmaz.
 *
 * Bu dosya sunucuda (ön render) ve tarayıcıda aynı çeviri fonksiyonunu kurar.
 * Tarayıcıya dil dosyasının tamamı gitmez: istemci bileşenleri yalnızca
 * ihtiyaç duydukları bölümleri alır (ClientMessages, src/i18n/server.tsx).
 * Bu yüzden çeviri dosyaları burada değil yalnızca messages.ts içinde
 * içe aktarılır; o dosya istemci bileşenlerinden çağrılmaz.
 */
export const SUPPORTED_LANGUAGES = ['tr', 'en'] as const
export type Language = (typeof SUPPORTED_LANGUAGES)[number]
export const DEFAULT_LANGUAGE: Language = 'tr'
export const LANGUAGE_STORAGE_KEY = 'tecktick.lang'

export type Messages = { [key: string]: string | Messages | Messages[] | string[] }

export type TOptions = {
  count?: number
  defaultValue?: string
  [key: string]: unknown
}

export type TFunction = {
  (key: string, options?: TOptions): string
  /** Dizi veya nesne döndüren anahtarlar (yasal metin bölümleri gibi) */
  object: <T>(key: string) => T
}

export function lookup(messages: Messages, key: string): unknown {
  let node: unknown = messages
  for (const part of key.split('.')) {
    if (!node || typeof node !== 'object') return undefined
    node = (node as Record<string, unknown>)[part]
  }
  return node
}

function interpolate(text: string, options?: TOptions): string {
  if (!options) return text
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name: string) =>
    name in options ? String(options[name]) : match)
}

/** i18next ile aynı yazım: {{değişken}}, count için _one/_other ekleri */
export function createT(messages: Messages, language: Language): TFunction {
  const plural = new Intl.PluralRules(language)
  const t = ((key: string, options?: TOptions) => {
    let value: unknown
    if (typeof options?.count === 'number') {
      value = lookup(messages, `${key}_${plural.select(options.count)}`) ?? lookup(messages, `${key}_other`)
    }
    value ??= lookup(messages, key)
    if (typeof value !== 'string') return options?.defaultValue ?? key
    return interpolate(value, options)
  }) as TFunction
  t.object = <T,>(key: string) => lookup(messages, key) as T
  return t
}

export function mergeMessages(base: Messages, extra: Messages): Messages {
  const result: Messages = { ...base }
  for (const [key, value] of Object.entries(extra)) {
    const current = result[key]
    result[key] = current && typeof current === 'object' && !Array.isArray(current) &&
      value && typeof value === 'object' && !Array.isArray(value)
      ? mergeMessages(current as Messages, value as Messages)
      : value
  }
  return result
}
