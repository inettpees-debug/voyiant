import Tile from '../components/Tile'
import PixelImage from '../components/PixelImage'
import { Chip } from '../components/PillSoon'
import { useT } from '../i18n'
import { assetById } from '../data'
import type { ColorToken } from '../data/types'

/** Geschäftsreisen-Kachel (Startseite): Kalender-Illustration in der Kachel,
 *  Chips unten. Breite aus der Slot-Liste. */
export default function BusinessTile({ color, span }: { color: ColorToken | null; span?: number }) {
  const { t } = useT()
  const kalender = assetById('kalender')
  return (
    <Tile span={span ?? 5} color={color} style={{ padding: 40, gap: 14 }}>
      {kalender && (
        <PixelImage
          asset={kalender}
          style={{ position: 'absolute', top: 28, right: 28, maxWidth: '55%' }}
          width={224}
          height={112}
        />
      )}
      <span className="label" style={{ marginTop: 128 }}>
        {t('businessLabel')}
      </span>
      <h2 className="h-40">{t('businessTitle')}</h2>
      <p className="muted" style={{ margin: 0, fontSize: 15 }}>
        {t('businessText')}
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 'auto' }}>
        <Chip>{t('businessChip1')}</Chip>
        <Chip>{t('businessChip2')}</Chip>
        {/* Nachreisende = Vision (Chip-Variante Weinrot zeigt „bald") */}
        <span className="chip chip-wine">{t('businessChip3')}</span>
      </div>
    </Tile>
  )
}
