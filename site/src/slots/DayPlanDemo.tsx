import Tile from '../components/Tile'
import { useT } from '../i18n'
import type { TKey } from '../i18n/de'
import { demo } from '../data'
import type { ColorToken } from '../data/types'

/** Tagesplan-Demo auf weißer Kachel (Planen-Seite, alte Fassung – Code bleibt,
 *  Slot ist aus der Liste genommen): Termin-Zettel oben in Flussrichtung,
 *  Tages-Label, Zeilen aus demo.samplePlan – derselbe Datentyp, den
 *  buildPlan() später liefert. */
export default function DayPlanDemo({ color, span }: { color: ColorToken | null; span?: number }) {
  const { t } = useT()
  const plan = demo.samplePlan
  return (
    <Tile span={span ?? 5} color={color} style={{ padding: '36px 32px', gap: 12 }}>
      <div className="note-card-static">
        <span className="label" style={{ fontSize: 14 }}>
          {t('planAnchorLabel')}
        </span>
        {plan.anchor && (
          <span className="note-card-title" style={{ fontSize: 24 }}>
            {plan.anchor.time} {plan.anchor.title}
          </span>
        )}
      </div>
      <span className="label">{t(plan.dayLabelKey as TKey)}</span>
      <h3 style={{ fontSize: 28, lineHeight: 1.1, letterSpacing: '-0.025em' }}>
        {t('dayPlanTitle')}
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 'auto' }}>
        {plan.stops.map((stop) => (
          <div className="plan-row plan-row-sm" key={stop.time}>
            <span className="plan-time muted">{stop.time}</span>
            <span
              className="plan-dot"
              style={{ background: stop.fixed ? 'var(--gelb)' : 'var(--plan-tag)' }}
            />
            <span style={{ fontSize: 15 }}>
              {stop.nameKey ? t(stop.nameKey as TKey) : stop.name}
            </span>
            <span
              className="plan-tag"
              style={{ background: stop.fixed ? 'var(--gelb)' : 'var(--plan-tag)' }}
            >
              {stop.tagKey ? t(stop.tagKey as TKey) : stop.tag}
            </span>
          </div>
        ))}
      </div>
    </Tile>
  )
}
