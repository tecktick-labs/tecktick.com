import { getTranslation } from '../i18n/server'
import { Link } from './Link'
import { Icon } from './Icons'
import { Wordmark } from './Logo'
import { approachSteps } from '../data/site'
import { routePath } from '../lib/routes'

export function Approach() {
  const { t } = getTranslation()

  return (
    <section className="approach" id="about">
      <article className="approach-office">
        <div className="mock-image mock-office" />
        <div className="office-overlay">
          <div className="office-brand">
            <Wordmark variant="light" />
          </div>
          <p className="multiline">{t('approach.office')}</p>
          <i className="rule" />
        </div>
      </article>

      <article className="approach-steps">
        <div className="approach-body">
          <h2 className="multiline">{t('approach.title')}</h2>
          <ol className="step-list">
            {approachSteps.map((item) => (
              <li key={item.key}>
                <span className="step-number">{item.step}</span>
                <div>
                  <strong>{t(`approach.steps.${item.key}.title`)}</strong>
                  <p>{t(`approach.steps.${item.key}.description`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <Link className="text-link" to={routePath('about')}>
          {t('aboutPage.kicker')}
          <Icon name="arrow" className="btn-icon" />
        </Link>
      </article>

      <article className="approach-vision">
        <div className="mock-image mock-gradient" />
        <p className="vision-text multiline">{t('approach.vision')}</p>
      </article>
    </section>
  )
}
