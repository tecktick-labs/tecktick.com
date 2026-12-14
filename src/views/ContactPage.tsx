import { Icon } from '../components/Icons'
import { Link } from '../components/Link'
import { ContactForm } from '../components/ContactForm'
import { contactEmail, contactPhone, whatsAppUrl } from '../data/site'
import type { Language } from '../i18n/core'
import { ClientMessages, getTranslation, setRequestLang } from '../i18n/server'
import { routePath } from '../lib/routes'
import { pageMetadata } from '../lib/seo'

export const contactMetadata = (lang: Language) => {
  const { t } = getTranslation(lang)
  return pageMetadata({ lang, path: routePath('contact'), title: t('contact.kicker'), description: t('contact.text') })
}

export function ContactPage({ lang }: { lang: Language }) {
  setRequestLang(lang)
  const { t } = getTranslation()

  return (
    <div className="page contact-page is-centered">
      <header className="page-head is-centered">
        <p className="kicker">{t('contact.kicker')}</p>
        <h1 className="multiline">{t('contact.title')}</h1>
        <p className="page-lead">{t('contact.text')}</p>
      </header>

      <ClientMessages sections={['contact.code', 'contact.form']}>
        <ContactForm />
      </ClientMessages>

      {/* Hızlı yollar: WhatsApp, telefon, e-posta, teklif formu */}
      <ul className="contact-quick">
        <li>
          <a href={whatsAppUrl(t('whatsapp.message'))} target="_blank" rel="noreferrer" className="is-primary">
            <Icon name="whatsapp" />
            <span>
              <strong>{t('contact.quick.whatsapp')}</strong>
              <small>{contactPhone.display}</small>
            </span>
          </a>
        </li>
        <li>
          <a href={contactPhone.href}>
            <Icon name="phone" />
            <span>
              <strong>{t('contact.quick.call')}</strong>
              <small>{contactPhone.display}</small>
            </span>
          </a>
        </li>
        <li>
          <a href={`mailto:${contactEmail}`}>
            <Icon name="mail" />
            <span>
              <strong>{t('contact.emailLabel')}</strong>
              <small>{contactEmail}</small>
            </span>
          </a>
        </li>
        <li>
          <Link to={routePath('quote')}>
            <Icon name="rocket" />
            <span>
              <strong>{t('nav.quote')}</strong>
              <small>{t('contact.quick.quote')}</small>
            </span>
          </Link>
        </li>
      </ul>
    </div>
  )
}
