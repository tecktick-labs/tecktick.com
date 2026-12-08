import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../components/Icons'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { contactEmail, quoteBudgets, quoteNeeds, quoteSteps, quoteTimelines } from '../data/site'
import { trackEvent } from '../lib/analytics'

const FORM_NAME = 'quote'
const STEP_COUNT = 3

type Status = 'idle' | 'sending' | 'success' | 'error'

const encode = (data: Record<string, string>) =>
  Object.entries(data)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&')

/**
 * Teklif formu: üç kısa adım (ne, bütçe ve zaman, iletişim).
 * İlk iki adım durumda tutulur, gönderimde son adımın alanlarıyla birleşir.
 * Alan adları index.html içindeki gizli "quote" formuyla birebir aynıdır.
 */
export function QuotePage() {
  const { t } = useTranslation()
  useDocumentMeta(t('quote.title'), t('quote.description'))
  const [step, setStep] = useState(0)
  const [needs, setNeeds] = useState<string[]>([])
  const [budget, setBudget] = useState('')
  const [timeline, setTimeline] = useState('')
  const [details, setDetails] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [status, setStatus] = useState<Status>('idle')

  const stepValid = step === 0 ? needs.length > 0 : step === 1 ? Boolean(budget && timeline) : true

  const toggleNeed = (key: string) =>
    setNeeds((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key])

  const next = () => {
    if (!stepValid) {
      setShowHint(true)
      return
    }
    setShowHint(false)
    setStep((current) => Math.min(current + 1, STEP_COUNT - 1))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step < STEP_COUNT - 1) {
      next()
      return
    }
    const form = event.currentTarget
    const payload: Record<string, string> = {
      'form-name': FORM_NAME,
      needs: needs.join(', '),
      budget,
      timeline,
      details,
    }
    new FormData(form).forEach((value, key) => {
      if (!(key in payload)) payload[key] = String(value)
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
      trackEvent('generate_lead', { form: FORM_NAME, subject: needs.join(',') })
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="page contact-page quote-page">
      <header className="page-head">
        <p className="kicker">{t('quote.kicker')}</p>
        <h1 className="multiline">{t('quote.heading')}</h1>
        <p className="page-lead">{t('quote.lead')}</p>
      </header>

      <div className="contact-layout">
        <section className="contact-form-card">
          {status === 'success' ? (
            <div className="quote-done" role="status">
              <Icon name="check" className="quote-done-icon" />
              <h2 className="contact-form-title">{t('quote.successTitle')}</h2>
              <p>{t('quote.successText')}</p>
            </div>
          ) : (
            <form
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

              <div className="quote-progress">
                <span>{t('quote.stepOf', { current: step + 1, total: STEP_COUNT })}</span>
                <ol aria-hidden="true">
                  {Array.from({ length: STEP_COUNT }, (_, index) => (
                    <li key={index} className={index <= step ? 'is-done' : undefined} />
                  ))}
                </ol>
              </div>

              {step === 0 && (
                <fieldset className="quote-step">
                  <legend className="contact-form-title">{t('quote.steps.needs')}</legend>
                  <p className="quote-hint">{t('quote.multiHint')}</p>
                  <div className="filter-chips quote-options">
                    {quoteNeeds.map((key) => (
                      <button
                        key={key}
                        type="button"
                        className={`chip${needs.includes(key) ? ' is-active' : ''}`}
                        aria-pressed={needs.includes(key)}
                        onClick={() => toggleNeed(key)}
                      >
                        {t(`contact.form.subjects.${key}`)}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              {step === 1 && (
                <fieldset className="quote-step">
                  <legend className="contact-form-title">{t('quote.steps.scope')}</legend>
                  <span className="quote-label">{t('quote.budget')}</span>
                  <div className="filter-chips quote-options" role="radiogroup" aria-label={t('quote.budget')}>
                    {quoteBudgets.map((key) => (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        className={`chip${budget === key ? ' is-active' : ''}`}
                        aria-checked={budget === key}
                        onClick={() => setBudget(key)}
                      >
                        {t(`quote.budgets.${key}`)}
                      </button>
                    ))}
                  </div>
                  <span className="quote-label">{t('quote.timeline')}</span>
                  <div className="filter-chips quote-options" role="radiogroup" aria-label={t('quote.timeline')}>
                    {quoteTimelines.map((key) => (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        className={`chip${timeline === key ? ' is-active' : ''}`}
                        aria-checked={timeline === key}
                        onClick={() => setTimeline(key)}
                      >
                        {t(`quote.timelines.${key}`)}
                      </button>
                    ))}
                  </div>
                  <label className="field">
                    <span>
                      {t('quote.details')}
                      <i>{t('contact.form.optional')}</i>
                    </span>
                    <textarea
                      rows={4}
                      value={details}
                      onChange={(event) => setDetails(event.target.value)}
                      placeholder={t('quote.detailsPlaceholder')}
                    />
                  </label>
                </fieldset>
              )}

              {step === 2 && (
                <fieldset className="quote-step">
                  <legend className="contact-form-title">{t('quote.steps.contact')}</legend>
                  <div className="field-row">
                    <label className="field">
                      <span>{t('contact.form.name')}</span>
                      <input type="text" name="name" required autoComplete="name"
                        placeholder={t('contact.form.namePlaceholder')} />
                    </label>
                    <label className="field">
                      <span>{t('contact.form.phone')}</span>
                      <input type="tel" name="phone" required autoComplete="tel" inputMode="tel"
                        placeholder={t('contact.form.phonePlaceholder')} />
                    </label>
                  </div>
                  <div className="field-row">
                    <label className="field">
                      <span>{t('contact.form.email')}<i>{t('contact.form.optional')}</i></span>
                      <input type="email" name="email" autoComplete="email"
                        placeholder={t('contact.form.emailPlaceholder')} />
                    </label>
                    <label className="field">
                      <span>{t('contact.form.company')}<i>{t('contact.form.optional')}</i></span>
                      <input type="text" name="company" autoComplete="organization"
                        placeholder={t('contact.form.companyPlaceholder')} />
                    </label>
                  </div>
                </fieldset>
              )}

              {showHint && !stepValid && (
                <p className="form-note is-error" role="alert">{t(`quote.missing.${step}`)}</p>
              )}

              <div className="form-foot quote-foot">
                {step > 0 && (
                  <button type="button" className="btn btn-outline" onClick={() => setStep(step - 1)}>
                    <Icon name="arrowLeft" className="btn-icon" />
                    {t('quote.back')}
                  </button>
                )}
                {step < STEP_COUNT - 1 ? (
                  <button key="next" type="button" className="btn btn-dark" onClick={next}>
                    {t('quote.next')}
                    <Icon name="arrow" className="btn-icon" />
                  </button>
                ) : (
                  <button key="submit" className="btn btn-dark" type="submit" disabled={status === 'sending'}>
                    {status === 'sending' ? t('contact.form.sending') : t('quote.submit')}
                    <Icon name="arrow" className="btn-icon" />
                  </button>
                )}
                {status === 'error' && (
                  <p className="form-note is-error" role="alert">
                    {t('quote.error', { email: contactEmail })}
                  </p>
                )}
              </div>
            </form>
          )}
        </section>

        <aside className="contact-aside quote-aside">
          <span className="section-label">{t('quote.afterTitle')}</span>
          <ol className="quote-after">
            {quoteSteps.map((key, index) => (
              <li key={key}>
                <span className="quote-after-num">{String(index + 1).padStart(2, '0')}</span>
                <span>
                  <strong>{t(`quote.after.${key}.title`)}</strong>
                  {t(`quote.after.${key}.text`)}
                </span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  )
}
