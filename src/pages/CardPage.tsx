import type React from 'react'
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
const SITE_HOST = 'tecktick.com'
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

type Action = 'call' | 'email' | 'save' | 'website'

export function CardPage() {
  const { t } = useTranslation()
  const { personId } = useParams()
  const card = findBusinessCard(personId)
  const role = card ? t(`card.people.${card.key}.role`) : ''

  useDocumentMeta(card?.name, card ? t('card.metaDescription', { name: card.name }) : undefined)

  if (!card) return <NotFoundPage />

  const track = (action: Action) => trackEvent('card_action', { card: card.id, action })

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

  const field = (key: string, value: React.ReactNode) => (
    <li>
      <span className="indent">
        <span className="code-key">{t(`card.code.${key}`)}</span>
        <span className="code-muted">: </span>
        {value}
        <span className="code-muted">,</span>
      </span>
    </li>
  )

  return (
    <div className="page card-page">
      <article className="code-card">
        <div className="code-card-bar" aria-hidden="true">
          <span className="code-card-dots">
            <span />
            <span />
            <span />
          </span>
          <span className="code-card-tab">{card.id}.ts</span>
          <LogoMark variant="light" />
        </div>

        <div className="code-card-body">
          <p className="code-card-prompt">
            <b>{t('card.code.prompt')}</b> $ {t('card.code.command')}
          </p>
          <h1 className="code-card-name">
            {card.name}
            <span className="code-card-cursor" aria-hidden="true" />
          </h1>
          <p className="code-card-role">
            {role} <span className="code-muted">@</span> <span lang="en">{COMPANY}</span>
          </p>

          <ol className="code-lines">
            <li>
              <span className="code-muted">{t('card.code.comment')}</span>
            </li>
            <li>
              <span>
                <span className="code-muted">const </span>
                <span className="code-key">{t('card.code.variable')}</span>
                <span className="code-muted"> = {'{'}</span>
              </span>
            </li>
            {card.phone &&
              field(
                'phone',
                <a className="code-string" href={card.phone.href} onClick={() => track('call')}>
                  "{card.phone.display}"
                </a>,
              )}
            {card.email &&
              field(
                'email',
                <a className="code-string" href={`mailto:${card.email}`} onClick={() => track('email')}>
                  "{card.email}"
                </a>,
              )}
            {field(
              'web',
              <Link className="code-string" to={routePath('home')} onClick={() => track('website')}>
                "{SITE_HOST}"
              </Link>,
            )}
            <li>
              <span className="code-muted">{'}'}</span>
            </li>
          </ol>
        </div>

        <div className="code-card-actions">
          {card.phone && (
            <a href={card.phone.href} onClick={() => track('call')}>
              <Icon name="phone" className="btn-icon" />
              {t('card.call')}
            </a>
          )}
          {card.email && (
            <a href={`mailto:${card.email}`} onClick={() => track('email')}>
              <Icon name="mail" className="btn-icon" />
              {t('card.email')}
            </a>
          )}
          <button type="button" className="is-primary" onClick={saveContact}>
            <Icon name="userPlus" className="btn-icon" />
            {t('card.save')}
          </button>
        </div>
      </article>
    </div>
  )
}
