import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../components/Icons'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { contactEmail, quoteNeeds, quoteSteps, quoteTimelines } from '../data/site'
import { trackEvent } from '../lib/analytics'
import { newSubmissionId, sendInquiry } from '../lib/inquiry'
import { routePath } from '../lib/routes'

const FORM_NAME = 'quote'
const STEP_COUNT = 3
/** Sunucu mesajı en fazla 2500 karakter kabul eder; ihtiyaç ve zaman satırlarına yer kalır */
const DETAILS_MAX = 2200

type Status = 'idle' | 'sending' | 'success' | 'invalid' | 'error'

/**
 * Teklif formu: üç kısa adım (ne, zaman ve ayrıntı, iletişim).
 * İlk iki adım durumda tutulur, gönderimde son adımın alanlarıyla birleşir.
 * Gönderimde ihtiyaç, zaman ve ayrıntı tek bir mesaj metnine yazılır ve
 * iletişim formuyla aynı yere gider (sendInquiry).
 */
export function QuotePage() {
  const { t, i18n } = useTranslation()
  useDocumentMeta(t('quote.title'), t('quote.description'))
  const submissionId = useRef('')
  const [step, setStep] = useState(0)
  const [needs, setNeeds] = useState<string[]>([])
  const [timeline, setTimeline] = useState('')
  const [details, setDetails] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [status, setStatus] = useState<Status>('idle')

  const stepValid = step === 0 ? needs.length > 0 : step === 1 ? Boolean(timeline) : true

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
    const data = new FormData(event.currentTarget)
    const field = (key: string) => String(data.get(key) ?? '')
    // Panelde okunacak tek metin: seçilen ihtiyaçlar, zaman ve ayrıntı
    const message = [
      `${t('quote.summary.needs')}: ${needs.map((key) => t(`contact.form.subjects.${key}`)).join(', ')}`,
      `${t('quote.summary.timeline')}: ${t(`quote.timelines.${timeline}`)}`,
      details.trim() ? `\n${details.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n')
    submissionId.current ||= newSubmissionId()

    setStatus('sending')
    try {
      const result = await sendInquiry({
        submissionId: submissionId.current,
        name: field('name'),
        phone: field('phone'),
        message,
        website: field('website'),
        language: i18n.language === 'en' ? 'en' : 'tr',
        page: routePath('quote'),
      })
      if (!result.ok) {
        setStatus(result.fields ? 'invalid' : 'error')
        return
      }
      setStatus('success')
      trackEvent('generate_lead', { form: FORM_NAME, subject: needs.join(',') })
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="page contact-page quote-page is-centered">
      <header className="page-head is-centered">
        <p className="kicker">{t('quote.kicker')}</p>
        <h1 className="multiline">{t('quote.heading')}</h1>
        <p className="page-lead">{t('quote.lead')}</p>
      </header>

      {/* Form kod editörü penceresi gibi görünür ve sayfanın ortasında durur */}
      <section className="dev-window quote-window">
        <div className="dev-window-bar">
          <span className="code-card-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="dev-window-tab">{t('quote.file')}</span>
        </div>
        <div className="dev-window-body">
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
              onSubmit={handleSubmit}
            >
              {/* Bal küpü: ziyaretçi görmez, dolduran bot sayılır */}
              <p className="hidden-field" aria-hidden="true">
                <label>
                  <input name="website" tabIndex={-1} autoComplete="off" />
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
                      maxLength={DETAILS_MAX}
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
                  <label className="dev-line">
                    <span className="dev-key">
                      {t('contact.code.name')}
                      <span className="visually-hidden"> {t('contact.form.name')}</span>
                    </span>
                    <input type="text" name="name" required autoComplete="name"
                      placeholder={t('contact.form.namePlaceholder')} />
                  </label>
                  <label className="dev-line">
                    <span className="dev-key">
                      {t('contact.code.phone')}
                      <span className="visually-hidden"> {t('contact.form.phone')}</span>
                    </span>
                    <input type="tel" name="phone" required autoComplete="tel" inputMode="tel"
                      pattern="\+?[0-9 ()\-]{7,20}" title={t('contact.form.phoneHint')}
                      placeholder={t('contact.form.phonePlaceholder')} />
                  </label>
                </fieldset>
              )}

              {showHint && !stepValid && (
                <p className="form-note is-error" role="alert">{t(`quote.missing.${step}`)}</p>
              )}

              <div className="form-foot quote-foot">
                {step > 0 && (
                  <button type="button" className="dev-back" onClick={() => setStep(step - 1)}>
                    <Icon name="arrowLeft" className="btn-icon" />
                    {t('quote.back')}
                  </button>
                )}
                {step < STEP_COUNT - 1 ? (
                  <button key="next" type="button" className="dev-submit" onClick={next}>
                    {t('quote.next')}
                    <Icon name="arrow" className="btn-icon" />
                  </button>
                ) : (
                  <button key="submit" className="dev-submit" type="submit" disabled={status === 'sending'}>
                    {status === 'sending' ? t('contact.form.sending') : t('quote.submit')}
                    <Icon name="arrow" className="btn-icon" />
                  </button>
                )}
                {status === 'invalid' && (
                  <p className="form-note is-error" role="alert">{t('contact.form.invalid')}</p>
                )}
                {status === 'error' && (
                  <p className="form-note is-error" role="alert">
                    {t('quote.error', { email: contactEmail })}
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </section>

      <section className="quote-after-row">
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
      </section>
    </div>
  )
}
