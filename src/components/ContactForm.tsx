'use client'

import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from '../i18n/client'
import { Icon } from './Icons'
import { Link } from './Link'
import { trackEvent } from '../lib/analytics'
import { newSubmissionId, sendInquiry } from '../lib/inquiry'
import { legalPath, routePath } from '../lib/routes'

const FORM_NAME = 'contact'

type Status = 'idle' | 'sending' | 'success' | 'invalid' | 'error'

/** İletişim formu: ad, telefon, mesaj. AS Kadro mesaj paneline gider (sendInquiry). */
export function ContactForm() {
  const { t, lang } = useTranslation()
  const [status, setStatus] = useState<Status>('idle')
  // Aynı mesajın tekrar gönderimi tek kayıt olsun diye her mesajın kendi kimliği vardır
  const submissionId = useRef('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const field = (key: string) => String(data.get(key) ?? '')
    submissionId.current ||= newSubmissionId()

    setStatus('sending')
    try {
      const result = await sendInquiry({
        submissionId: submissionId.current,
        name: field('name'),
        phone: field('phone'),
        message: field('message'),
        website: field('website'),
        language: lang,
        page: routePath('contact'),
      })
      if (!result.ok) {
        setStatus(result.fields ? 'invalid' : 'error')
        return
      }
      setStatus('success')
      trackEvent('generate_lead', { form: FORM_NAME })
      submissionId.current = ''
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  //  Form kod editörü penceresi gibi görünür; alanlar satır satır 
  return (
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
          onSubmit={handleSubmit}
        >
          {/* Bal küpü: ziyaretçi görmez, dolduran bot sayılır */}
          <p className="hidden-field" aria-hidden="true">
            <label>
              <input name="website" tabIndex={-1} autoComplete="off" />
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
              pattern="\+?[0-9 ()\-]{7,20}"
              title={t('contact.form.phoneHint')}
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
              maxLength={2500}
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
            {status === 'invalid' && (
              <p className="dev-status is-error" role="alert">{t('contact.form.invalid')}</p>
            )}
            {status === 'error' && (
              <p className="dev-status is-error" role="alert">{t('contact.form.error')}</p>
            )}
          </div>
          <p className="dev-consent">
            {t('contact.form.consent')}{' '}
            <Link to={legalPath('kvkk')}>{t('contact.form.consentLink')}</Link>
          </p>
        </form>
      </section>
  )
}
