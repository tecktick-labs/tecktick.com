import { QuoteWizard } from '../components/QuoteWizard'
import { quoteSteps } from '../data/site'
import type { Language } from '../i18n/core'
import { ClientMessages, getTranslation, setRequestLang } from '../i18n/server'
import { routePath } from '../lib/routes'
import { pageMetadata } from '../lib/seo'

export const quoteMetadata = (lang: Language) => {
  const { t } = getTranslation(lang)
  return pageMetadata({ lang, path: routePath('quote'), title: t('quote.title'), description: t('quote.description') })
}

export function QuotePage({ lang }: { lang: Language }) {
  setRequestLang(lang)
  const { t } = getTranslation()

  return (
    <div className="page contact-page quote-page is-centered">
      <header className="page-head is-centered">
        <p className="kicker">{t('quote.kicker')}</p>
        <h1 className="multiline">{t('quote.heading')}</h1>
        <p className="page-lead">{t('quote.lead')}</p>
      </header>

      <ClientMessages sections={['quote', 'contact.code', 'contact.form']}>
        <QuoteWizard />
      </ClientMessages>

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
