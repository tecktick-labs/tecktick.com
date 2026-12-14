'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from '../i18n/client'
import { Link } from './Link'
import { onConsentOpen, openConsent, readConsent, saveConsent, type ConsentChoice } from '../lib/consent'
import { legalPath } from '../lib/routes'

/**
 * Köşede duran küçük onay kartı. Sayfayı kapatmaz, kaydırmayı engellemez.
 * Seçimden sonra gizlenir; alt bilgideki "Çerez tercihleri" ile geri gelir.
 */
export function CookieConsent() {
  const { t } = useTranslation()
  // Ön render edilen HTML'de kart yoktur; seçim tarayıcıda okunur (hydrate uyumu)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (readConsent() === null) setIsOpen(true)
    return onConsentOpen(() => setIsOpen(true))
  }, [])

  if (!isOpen) return null

  const choose = (choice: ConsentChoice) => {
    saveConsent(choice)
    setIsOpen(false)
  }

  return (
    <section className="consent" aria-label={t('consent.label')}>
      <p className="consent-text">
        {t('consent.text')}{' '}
        <Link to={legalPath('cookies')}>{t('consent.policy')}</Link>
      </p>
      <div className="consent-actions">
        <button type="button" className="consent-btn" onClick={() => choose('denied')}>
          {t('consent.reject')}
        </button>
        <button
          type="button"
          className="consent-btn consent-btn-accept"
          onClick={() => choose('granted')}
        >
          {t('consent.accept')}
        </button>
      </div>
    </section>
  )
}

/** Alt bilgideki "Çerez tercihleri": kartı yeniden açar */
export function ConsentManageButton({ label }: { label: string }) {
  return (
    <button type="button" className="footer-legal-btn" onClick={openConsent}>
      {label}
    </button>
  )
}
