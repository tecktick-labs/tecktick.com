import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { Icon } from '../components/Icons'
import { LogoMark } from '../components/Logo'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { trackEvent } from '../lib/analytics'
import { routePath } from '../lib/routes'
import { findBusinessCard, type BusinessCard } from '../data/site'
import { NotFoundPage } from './NotFoundPage'

const SITE_URL = 'https://tecktick.com'
const COMPANY = 'Tecktick Labs'

/** vCard 3.0: iOS ve Android rehberleri ek uygulama olmadan açar. */
function buildVCard(card: BusinessCard, role: string) {
  const [first, ...rest] = card.name.split(' ')
  const last = rest.join(' ')
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${last};${first};;;`,
    `FN:${card.name}`,
    `ORG:${COMPANY}`,
    `TITLE:${role}`,
    card.phone ? `TEL;TYPE=CELL:${card.phone.href.replace('tel:', '')}` : '',
    card.email ? `EMAIL;TYPE=WORK:${card.email}` : '',
    `URL:${SITE_URL}`,
    'END:VCARD',
  ]
  return lines.filter(Boolean).join('\r\n')
}

export function CardPage() {
  const { t } = useTranslation()
  const { personId } = useParams()
  const card = findBusinessCard(personId)
  const role = card ? t(`card.people.${card.key}.role`) : ''

  useDocumentMeta(card?.name, card ? t('card.metaDescription', { name: card.name }) : undefined)

  if (!card) return <NotFoundPage />

  const track = (action: 'call' | 'email' | 'save' | 'website') =>
    trackEvent('card_action', { card: card.id, action })

  const saveContact = () => {
    track('save')
    const blob = new Blob([buildVCard(card, role)], { type: 'text/vcard;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${card.id}.vcf`
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="page card-page">
      <article className="biz-card">
        <header className="biz-card-head">
          <LogoMark className="biz-card-logo" />
          <p className="kicker" lang="en">{COMPANY}</p>
          <h1>{card.name}</h1>
          <p className="biz-card-role">{role}</p>
        </header>

        <ul className="biz-card-actions">
          {card.phone && (
            <li>
              <a href={card.phone.href} onClick={() => track('call')}>
                <Icon name="phone" className="biz-card-icon" />
                <span>
                  <strong>{t('card.call')}</strong>
                  <small>{card.phone.display}</small>
                </span>
              </a>
            </li>
          )}
          {card.email && (
            <li>
              <a href={`mailto:${card.email}`} onClick={() => track('email')}>
                <Icon name="mail" className="biz-card-icon" />
                <span>
                  <strong>{t('card.email')}</strong>
                  <small>{card.email}</small>
                </span>
              </a>
            </li>
          )}
          <li>
            <Link to={routePath('home')} onClick={() => track('website')}>
              <Icon name="web" className="biz-card-icon" />
              <span>
                <strong>{t('card.website')}</strong>
                <small>tecktick.com</small>
              </span>
            </Link>
          </li>
        </ul>

        <button type="button" className="btn btn-dark biz-card-save" onClick={saveContact}>
          <Icon name="userPlus" className="btn-icon" />
          {t('card.save')}
        </button>
      </article>
    </div>
  )
}
