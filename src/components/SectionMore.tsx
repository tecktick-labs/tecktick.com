import { getTranslation } from '../i18n/server'
import { Link } from './Link'
import { Icon } from './Icons'

/** Ana sayfa bölümlerinin altındaki ortalanmış "Tümünü gör" butonu. */
export function SectionMore({ to }: { to: string }) {
  const { t } = getTranslation()

  return (
    <div className="section-more">
      <Link className="btn btn-outline" to={to}>
        {t('common.viewAll')}
        <Icon name="arrow" className="btn-icon" />
      </Link>
    </div>
  )
}
