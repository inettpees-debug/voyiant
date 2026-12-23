import type { PlanStop } from '../data/types'
import { useT } from '../i18n'
import type { TKey } from '../i18n/de'

/**
 * Tagesplan-Zeile: Raster 60px | 18px | 1fr | auto, Uhrzeit in Pixelify,
 * eckiger Farbpunkt, Tag-Pill in derselben Farbe. Hervorgehobene Zeile
 * (fixed, z. B. das Abendessen) => Gelb (theme.components.fixedAnchor:
 * „hier passiert etwas“), zeigt aber ihren eigenen Tag-Text.
 * Ortsnamen/Tags kommen aus i18n (stop.nameKey/tagKey), mit Klartext-Fallback
 * aus den Daten (App-Kompatibilität).
 */
export default function DayPlanRow({ stop }: { stop: PlanStop }) {
  const { t } = useT()
  const highlight = stop.fixed === true
  const dotColor = highlight ? 'var(--gelb)' : 'var(--plan-tag)'
  const name = stop.nameKey
    ? t(stop.nameKey as TKey)
    : (stop.name ?? '')
  const tag = stop.tagKey ? t(stop.tagKey as TKey) : (stop.tag ?? '')
  return (
    <div className="plan-row">
      <span className="plan-time muted">{stop.time}</span>
      <span className="plan-dot" style={{ background: dotColor }} />
      <span>{name}</span>
      <span
        className="plan-tag"
        style={highlight ? { background: 'var(--gelb)' } : undefined}
      >
        {tag}
      </span>
    </div>
  )
}
