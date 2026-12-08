import i18n, { type Resource } from 'i18next'
import { initReactI18next } from 'react-i18next'

export const SUPPORTED_LANGUAGES = ['tr', 'en'] as const
export type Language = (typeof SUPPORTED_LANGUAGES)[number]

export const DEFAULT_LANGUAGE: Language = 'tr'
export const LANGUAGE_STORAGE_KEY = 'tecktick.lang'

/**
 * Tek çeviri kaynağı: src/locales/*.json
 * Arayüzde görünen hiçbir metin bileşenlerin içine yazılmaz.
 *
 * Tarayıcıda yalnızca adresin dili yüklenir (main.tsx, ayrı paket); ön
 * render iki dili birden verir (entry-server.tsx). Dil, adresten gelir:
 * /en/... İngilizce, diğerleri Türkçe. Seçim LANGUAGE_STORAGE_KEY altında
 * saklanır ve main.tsx ilk açılışta buna göre yönlendirir.
 */
export function initI18n(resources: Resource, language: Language) {
  return i18n.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: [...SUPPORTED_LANGUAGES],
    load: 'languageOnly',
    interpolation: { escapeValue: false },
    initAsync: false,
  })
}

/** Adresin diline ait çeviri dosyasını ayrı paket olarak yükler. */
export function loadMessages(language: Language) {
  return language === 'en'
    ? import('./locales/en.json').then((module) => module.default)
    : import('./locales/tr.json').then((module) => module.default)
}

export default i18n
