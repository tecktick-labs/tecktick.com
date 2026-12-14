'use client'

import { usePathname } from 'next/navigation'
import { useTranslation } from '../i18n/client'
import { LANGUAGE_STORAGE_KEY, SUPPORTED_LANGUAGES, type Language } from '../i18n/core'
import { localizedPath } from '../lib/routes'

export function LanguageSwitcher() {
  const { t, lang: active } = useTranslation()
  const pathname = usePathname() ?? '/'

  const changeLanguage = (language: Language) => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    const query = new URLSearchParams(window.location.search)
    query.delete('lng')
    const search = query.size ? `?${query}` : ''
    window.location.assign(`${localizedPath(pathname, language)}${search}`)
  }

  return (
    <div className="lang-switch" role="group" aria-label={t('language.label')}>
      {SUPPORTED_LANGUAGES.map((lang) => (
        <button
          key={lang}
          type="button"
          className={active === lang ? 'is-active' : undefined}
          aria-pressed={active === lang}
          lang={lang}
          onClick={() => changeLanguage(lang)}
        >
          {t(`language.${lang}Short`)}
        </button>
      ))}
    </div>
  )
}
