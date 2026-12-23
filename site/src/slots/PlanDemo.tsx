import Tile from '../components/Tile'
import DayPlanRow from '../components/DayPlanRow'
import { useT } from '../i18n'
import type { TKey } from '../i18n/de'
import { demo } from '../data'
import type { ColorToken } from '../data/types'

/** Planen-Demo (Startseite, weinrot): Label „Dein Tag" oben rechts,
 *  02 · Planen, Überschrift, Tageszeile „Samstag · Kopenhagen" und die
 *  Planzeilen aus demo.samplePlan (später: echter buildPlan()-Output).
 *  Die hervorgehobene Abendzeile trägt Gelb („hier passiert etwas"). */
export default function PlanDemo({ color, span }: { color: ColorToken | null; span?: number }) {
  const { t } = useT()
  const plan = demo.samplePlan
  return (
    <Tile
      span={span ?? 7}
      color={color}
      style={{ padding: 40, gap: 18 }}
    >
      <span
        className="label"
        style={{ position: 'absolute', top: 32, right: 36 }}
      >
        {t('planDayTag')}
      </span>
      <span className="label">{t('planLabel')}</span>
      <h2 className="h-48" style={{ maxWidth: 440 }}>
        {t('planTitle')}
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 6 }}>
        <span className="label" style={{ marginBottom: 2 }}>
          {t(plan.dayLabelKey as TKey)}
        </span>
        {plan.stops.map((stop) => (
          <DayPlanRow key={stop.time} stop={stop} />
        ))}
      </div>
    </Tile>
  )
}
