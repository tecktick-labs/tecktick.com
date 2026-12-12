import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { contactEmail, contactPhone, whatsAppUrl } from '../data/site'
import { trackEvent } from '../lib/analytics'
import { routePath } from '../lib/routes'

const FORM_NAME = 'contact'

type Status = 'idle' | 'sending' | 'success' | 'error'

const encode = (data: Record<string, string>) =>
  Object.entries(data)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&')

export function ContactPage() {
  const { t } = useTranslation()
  useDocumentMeta(t('contact.kicker'), t('contact.text'))
  const [status, setStatus] = useState<Status>('idle')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const payload: Record<string, string> = { 'form-name': FORM_NAME }
    data.forEach((value, key) => {
      payload[key] = String(value)
    })

    setStatus('sending')
    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encode(payload),
      })
      if (!response.ok) throw new Error(String(response.status))
      setStatus('success')
      trackEvent('generate_lead', { form: FORM_NAME })
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="page contact-page is-centered">
      <header className="page-head is-centered">
        <p className="kicker">{t('contact.kicker')}</p>
        <h1 className="multiline">{t('contact.title')}</h1>
        <p className="page-lead">{t('contact.text')}</p>
      </header>

      {/* Form kod editörü penceresi gibi görünür; alanlar satır satır */}
      <section className="dev-window" aria-labelledby="contact-form-title">
        <div className="dev-window-bar">
          <span className="code-card-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="dev-window-tab">{t('contact.code.file')}</span>
          <h2 className="visually-hidden" id="contact-form-title">{t('contact.form.title')}</h2>
        </div>

        <form
          className="dev-form"
          name={FORM_NAME}
          method="post"
          data-netlify="true"
          data-netlify-honeypot="bot-field"
          onSubmit={handleSubmit}
        >
          <input type="hidden" name="form-name" value={FORM_NAME} />
          <p className="hidden-field">
            <label>
              <input name="bot-field" tabIndex={-1} autoComplete="off" />
            </label>
          </p>

          <p className="dev-comment" aria-hidden="true">{t('contact.code.comment')}</p>

          <label className="dev-line">
            <span className="dev-key">
              {t('contact.code.name')}
              <span className="visually-hidden"> {t('contact.form.name')}</span>
            </span>
            <input
              type="text"
              name="name"
              required
              autoComplete="name"
              placeholder={t('contact.form.namePlaceholder')}
            />
          </label>

          <label className="dev-line">
            <span className="dev-key">
              {t('contact.code.phone')}
              <span className="visually-hidden"> {t('contact.form.phone')}</span>
            </span>
            <input
              type="tel"
              name="phone"
              required
              autoComplete="tel"
              inputMode="tel"
              placeholder={t('contact.form.phonePlaceholder')}
            />
          </label>

          <label className="dev-line is-block">
            <span className="dev-key">
              {t('contact.code.message')}
              <span className="visually-hidden"> {t('contact.form.message')}</span>
            </span>
            <textarea
              name="message"
              rows={5}
              required
              placeholder={t('contact.form.messagePlaceholder')}
            />
          </label>

          <div className="dev-actions">
            <button className="dev-submit" type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? t('contact.form.sending') : t('contact.code.submit')}
              <Icon name="arrow" className="btn-icon" />
            </button>
            {status === 'success' && (
              <p className="dev-status is-success" role="status">{t('contact.form.success')}</p>
            )}
            {status === 'error' && (
              <p className="dev-status is-error" role="alert">{t('contact.form.error')}</p>
            )}
          </div>
        </form>
      </section>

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
