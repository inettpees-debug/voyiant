import Tile from '../components/Tile'
import PixelImage from '../components/PixelImage'
import PillSoon from '../components/PillSoon'
import { Chip } from '../components/PillSoon'
import Button from '../components/Button'
import TripPassCard from './TripPassCard'
import { useT } from '../i18n'
import { assetById, featureById } from '../data'
import type { ColorToken } from '../data/types'

/** Buchen-Kachel (feature:booking): Startseite Ultramarin, volle Breite –
 *  Label + Bald-Pill, Überschrift, Text, Chips und die Trip-Pass-Karte.
 *  Bald-Pill nur aus status === 'soon'.
 *  (Der alte Seiten-Hero „variant=page" bleibt als Code erhalten, ist aber
 *  nicht mehr in den Slot-Listen.) */
export default function BookingTile({
  color,
  span,
  variant,
}: {
  color: ColorToken | null
  span?: number
  variant?: string
}) {
  const { t } = useT()
  const feature = featureById('booking')
  const zug = assetById('zug')
  const isPage = variant === 'page'

  if (isPage) {
    // alte Buchen-Seiten-Hero (weiß) – Code bleibt, wird nicht mehr gerendert
    return (
      <Tile
        span={span ?? 12}
        color={color}
        style={{
          flexDirection: 'row',
          padding: '56px 48px',
          flexWrap: 'wrap',
          gap: 40,
          alignItems: 'center',
          minHeight: 520,
        }}
      >
        <div style={{ flex: '1 1 460px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <span className="label">
            {t('bookingLabel')}
            {feature?.status === 'soon' && <PillSoon />}
          </span>
          <h1 className="hero-h" style={{ maxWidth: 600 }}>
            {t('bookingTitle')}
          </h1>
          <p className="muted" style={{ margin: 0, fontSize: 18, lineHeight: 1.5, maxWidth: 540 }}>
            {t('bookingText')}
          </p>
          <Button
            as="a"
            href="#/beta"
            variant="wine"
            style={{
              alignSelf: 'flex-start',
              height: 48,
              padding: '0 22px',
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            {t('heroBuchenCta')}
          </Button>
        </div>
        <div style={{ flex: '0 1 400px', position: 'relative', minHeight: 440, minWidth: 280 }}>
          <div style={{ position: 'absolute', top: 0, right: 20, width: 320, transform: 'rotate(-5deg)' }}>
            <TripPassCard />
          </div>
          {zug && (
            <PixelImage
              asset={zug}
              style={{ position: 'absolute', left: 0, bottom: 0 }}
              width={360}
              height={120}
            />
          )}
        </div>
      </Tile>
    )
  }

  return (
    <Tile
      span={span ?? 12}
      color={color}
      style={{
        flexDirection: 'row',
        padding: 48,
        flexWrap: 'wrap',
        gap: 40,
        alignItems: 'center',
        minHeight: 420,
      }}
    >
      <div
        style={{
          flex: '1 1 420px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <span className="label">
          {t('bookingLabel')}
          {feature?.status === 'soon' && <PillSoon />}
        </span>
        <h2 className="h-56" style={{ maxWidth: 520 }}>
          {t('bookingTitle')}
        </h2>
        <p className="muted" style={{ margin: 0, fontSize: 16, maxWidth: 500 }}>
          {t('bookingText')}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Chip>{t('bookingChip1')}</Chip>
          <Chip>{t('bookingChip2')}</Chip>
          <Chip>{t('bookingChip3')}</Chip>
          <Chip>{t('bookingChip4')}</Chip>
        </div>
      </div>
      <div
        style={{
          flex: '0 1 380px',
          position: 'relative',
          minHeight: 380,
          minWidth: 260,
        }}
      >
        {/* Trip Pass: gedrehte Karte, Zug unten – beides vollständig in
            der Kachel (overflow hidden). Ohne QR: keine „ein Code für
            alle Einlässe"-Optik. */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            right: 24,
            width: 'min(300px, 100% - 24px)',
            transform: 'rotate(-5deg)',
          }}
        >
          <TripPassCard />
        </div>
        {zug && (
          <PixelImage
            asset={zug}
            style={{ position: 'absolute', left: 0, bottom: 0, maxWidth: '80%' }}
            width={360}
            height={120}
          />
        )}
      </div>
    </Tile>
  )
}
