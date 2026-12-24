import type { ReactNode } from 'react'
import Tile from '../components/Tile'
import PixelImage from '../components/PixelImage'
import Button from '../components/Button'
import DayPlanRow from '../components/DayPlanRow'
import { Chip } from '../components/PillSoon'
import TripPassCard from './TripPassCard'
import { useT } from '../i18n'
import { cityLabel } from '../i18n/cityLabels'
import type { TKey } from '../i18n/de'
import { assetById, demo } from '../data'
import type { ColorToken } from '../data/types'

/** Vorschau-Inhalt + Beta-Karten-Copy je Seite (alles i18n, Struktur hier). */
interface PreviewConfig {
  titleKey: TKey
  textKey: TKey
  render: (t: (key: TKey) => string) => ReactNode
}

/** Szenen-Karte mit Stadt-Pill (Board-Vorschau, Inspiration). */
function SceneCard({ id, label }: { id: string; label: string }) {
  const asset = assetById(id)
  if (!asset) return null
  return (
    <div className="scene-card" style={{ height: 170 }}>
      <PixelImage asset={asset} />
      <span className="image-tile-label">{label}</span>
    </div>
  )
}

/** Neutrale Platzhalter-Zeilen (Community-Vorschau): Flächen statt
 *  erfundener Namen, Zitate, Gesichter oder Sterne. */
function PhLines({ widths }: { widths: number[] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {widths.map((w, i) => (
        <div key={i} className="ph-line" style={{ width: `${w}%` }} />
      ))}
    </div>
  )
}

const PREVIEWS: Record<string, PreviewConfig> = {
  inspo: {
    titleKey: 'betaCardInspoTitle',
    textKey: 'betaCardInspoText',
    render: (t) => (
      <div className="preview-grid">
        {(['lissabon', 'kopenhagen', 'amsterdam', 'barcelona', 'alpen', 'berlin'] as const).map(
          (id) => {
            const asset = assetById(id)
            return <SceneCard key={id} id={id} label={asset ? cityLabel(asset.city, t) : ''} />
          },
        )}
      </div>
    ),
  },
  community: {
    titleKey: 'betaCardCommTitle',
    textKey: 'betaCardCommText',
    render: (t) => (
      <div className="preview-grid">
        {(
          [
            ['previewTips', [92, 70, 84]],
            ['previewRoutes', [80, 94, 62]],
            ['previewFeedback', [88, 66]],
          ] as const
        ).map(([chipKey, widths]) => (
          <div key={chipKey} className="ph-card">
            <Chip>{t(chipKey as TKey)}</Chip>
            <PhLines widths={[...widths]} />
          </div>
        ))}
      </div>
    ),
  },
  planen: {
    titleKey: 'betaCardPlanenTitle',
    textKey: 'betaCardPlanenText',
    render: (t) => (
      <div className="preview-plan">
        <div className="preview-plan-rows">
          <span className="label">{t('demoDayLabel')}</span>
          {demo.samplePlan.stops.map((stop) => (
            <DayPlanRow key={stop.time} stop={stop} />
          ))}
        </div>
        <div className="preview-map">
          <svg aria-hidden="true" width="220" height="130" viewBox="0 0 220 130" fill="none">
            <path
              d="M15 105 C 60 100, 70 55, 120 55 S 195 30, 205 18"
              stroke="#101114"
              strokeOpacity="0.35"
              strokeWidth="3"
              strokeDasharray="2 10"
              strokeLinecap="round"
            />
            <circle cx="15" cy="105" r="6" fill="#101114" fillOpacity="0.35" />
            <circle cx="205" cy="18" r="6" fill="var(--gelb)" />
          </svg>
        </div>
      </div>
    ),
  },
  buchen: {
    titleKey: 'betaCardBuchenTitle',
    textKey: 'betaCardBuchenText',
    render: () => (
      <div className="preview-buchen">
        <div style={{ transform: 'rotate(-4deg)', width: 'min(320px, 100%)' }}>
          <TripPassCard />
        </div>
      </div>
    ),
  },
  business: {
    titleKey: 'betaCardBizTitle',
    textKey: 'betaCardBizText',
    render: (t) => {
      const kalender = assetById('kalender')
      return (
        <div className="preview-week">
          {kalender && (
            <PixelImage
              asset={kalender}
              style={{ width: 'min(384px, 100%)', height: 'auto', transform: 'rotate(-3deg)' }}
            />
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(['bizCal1', 'bizCal2', 'bizCal3'] as const).map((k) => (
              <Chip key={k}>{t(k)}</Chip>
            ))}
          </div>
        </div>
      )
    },
  },
}

/**
 * Seiten-Ende-Muster (Inspiration, Community, Planen, Buchen,
 * Geschäftsreisen): eine volle Breite-Kachel deutet die spätere App an –
 * rein dekorativ (geblurrt, aria-hidden, inert, keine Klick-/Tastatur-
 * Ziele) – und die scharfe Beta-Karte liegt gut lesbar darüber. Sie trägt
 * den einzigen Beta-Button im Seiteninhalt (der in der Navigation bleibt).
 */
export default function PagePreview({
  variant,
  color,
  span,
}: {
  variant: string
  color: ColorToken | null
  span?: number
}) {
  const { t } = useT()
  const cfg = PREVIEWS[variant]
  if (!cfg) return null
  return (
    <Tile
      span={span ?? 12}
      color={color}
      className="preview-tile"
      style={{ padding: '36px 40px 40px' }}
    >
      <div className="preview-stage">
        <div className="preview-blur" aria-hidden="true" inert={true}>
          {cfg.render(t)}
        </div>
        <div className="preview-beta-card">
          <h2 style={{ fontSize: 36, lineHeight: 1.03 }}>{t(cfg.titleKey)}</h2>
          <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
            {t(cfg.textKey)}
          </p>
          <Button
            as="a"
            href="#/beta"
            variant="accent"
            style={{
              alignSelf: 'flex-start',
              height: 48,
              padding: '0 22px',
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            {t('navBeta')}
          </Button>
        </div>
      </div>
    </Tile>
  )
}
