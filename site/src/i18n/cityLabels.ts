// Städte-Namen: Daten (assets.json, events.json) führen deutsche Namen;
// nur wo die englische Fassung abweicht, zeigt ein i18n-Key die Übersetzung.
import type { TKey } from './de'

const CITY_KEYS: Record<string, TKey> = {
  Lissabon: 'cityLissabon',
  Kopenhagen: 'cityKopenhagen',
  München: 'cityMuenchen',
  Köln: 'cityKoeln',
  Alpen: 'cityAlpen',
}

type Translate = (key: TKey) => string

/** Übersetzter Stadt-Name (roter Fallback, wenn EN/DE gleich sind). */
export function cityLabel(city: string | undefined, t: Translate): string {
  if (!city) return ''
  const key = CITY_KEYS[city]
  return key ? t(key) : city
}
