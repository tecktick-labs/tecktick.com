import { getTranslation } from '../i18n/server'
import { Icon } from './Icons'
import { whatsAppUrl } from '../data/site'

/** Sağ alt köşede duran WhatsApp butonu; hazır bir mesajla sohbeti açar. */
export function WhatsAppButton() {
  const { t } = getTranslation()

  return (
    <a
      className="wa-float"
      href={whatsAppUrl(t('whatsapp.message'))}
      target="_blank"
      rel="noreferrer"
      aria-label={t('whatsapp.label')}
    >
      <Icon name="whatsapp" />
      <span className="wa-float-label">{t('whatsapp.label')}</span>
    </a>
  )
}
