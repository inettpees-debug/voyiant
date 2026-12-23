import Tile from '../components/Tile'
import PillSoon from '../components/PillSoon'
import Button from '../components/Button'
import { useT } from '../i18n'
import { featureById } from '../data'
import type { ColorToken } from '../data/types'

/** Community-Kachel (Startseite, gelb – ersetzt die Event-Kachel):
 *  Label + Bald-Pill (nur aus feature.status), Überschrift, Text und ein
 *  Button zur Community-Seite. */
export default function CommunityTile({
  color,
  span,
}: {
  color: ColorToken | null
  span?: number
}) {
  const { t } = useT()
  const feature = featureById('community')
  return (
    <Tile span={span ?? 4} color={color} style={{ padding: 28, gap: 14, minHeight: 300 }}>
      <span className="label">
        {t('commLabel')}
        {feature?.status === 'soon' && <PillSoon tone={color === 'wine' ? 'light' : 'wine'} />}
      </span>
      <h3 className="h-24">{t('commTitle')}</h3>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>
        {t('commText')}
      </p>
      <Button
        as="a"
        href="#/community"
        variant="wine"
        style={{ marginTop: 'auto', alignSelf: 'flex-start', fontWeight: 600 }}
      >
        {t('commCta')}
      </Button>
    </Tile>
  )
}
