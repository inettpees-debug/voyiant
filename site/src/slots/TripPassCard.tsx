import { useT } from '../i18n'
import type { TKey } from '../i18n/de'
import { demo } from '../data'

/**
 * Trip-Pass-Karte (Baustein für Startseiten-Buchen-Kachel und die
 * Buchen-Vorschau): Stadt-Titel, „Trip Pass"-Label, vier Einträge.
 * Bewusst ohne QR-Code: ein einzelner Code soll nicht so wirken, als
 * funktioniere er überall am Einlass; die Tickets leben pro Eintrag.
 */
export default function TripPassCard({ titleSize = 30 }: { titleSize?: number }) {
  const { t } = useT()
  const tripPass = demo.tripPass
  return (
    <div
      style={{
        background: '#fff',
        color: 'var(--text)',
        borderRadius: 24,
        padding: 24,
        boxShadow: '0 22px 40px rgba(16,17,20,0.22)',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <span className="note-card-title" style={{ fontSize: titleSize }}>
          {t(tripPass.cityKey as TKey)}
        </span>
        <span className="label" style={{ fontSize: 15, color: 'var(--ultramarin)' }}>
          {t('tripPassLabel')}
        </span>
      </div>
      <div
        style={{
          display: 'flex',
          gap: 16,
          alignItems: 'center',
          borderTop: '2px dashed #E2DDD2',
          paddingTop: 14,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, minWidth: 140 }}>
          {tripPass.items.map((item) => (
            <span key={item.id}>{t(item.labelKey as TKey)}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
