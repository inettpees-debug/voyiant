// Copy-Zuordnung pro Feature-Instanz: Slot|Variante → i18n-Keys + Darstellung.
// Alle Texte leben in den i18n-Dateien; hier stehen nur Key-Identifikatoren
// und Darstellungs-Flags (wie buildPlan seine Konfiguration trägt).
import type { TKey } from '../i18n/de'

export interface FeatureCopy {
  titleKey: TKey
  textKey: TKey
  labelKey?: TKey
  /** große Pixelify-Zahl oben statt Icon: '15+' aus feature.stat,
   *  Pausen aus config.lunchDefaultMin, Peak-Zeit aus config.peakTime */
  stat?: 'feature' | 'breaksConfig' | 'crowdsPeak'
  /** Schriftgröße der Kennzahl (Referenz: 15+ 64px, 45 Min./12:30 40px) */
  statSize?: number
  /** Überschriften-Größe (px) */
  hSize?: 24 | 26 | 28 | 30 | 36 | 40 | 48
  /** Icon oben (Pixel-Größe; breite Icons als {w,h}, z. B. Zug 216×72) */
  iconSize?: number | { w: number; h: number }
  /** Kachel-Innenabstand statt Standard (26) */
  padding?: number | string
  /** Mindeshöhe der Kachel (px) */
  minHeight?: number
  /** Bald-Pill (Status-Abgleich bleibt; Referenz zeigt sie z. B. beim
   *  Trip Pass nicht, obwohl status === 'soon') */
  pill?: boolean
  /** Bild oben rechts, absolut (alt: Handy im Reel-Import) */
  imgTopRight?: { w: number; h: number }
  /** Bild unten rechts, absolut (Referenz: group planen, gruppe 320px) */
  imgBottomRight?: boolean
  /** Bild unten in Flussrichtung: rechts (320px) oder volle Breite –
   *  schließt Kachel unten ab (Referenz: group buchen/business) */
  imgBottomStatic?: { w?: number; full?: boolean }
  /** Vollflächen-Hintergrundbild (Asset aus slot.assets) */
  bgImg?: boolean
  /** Profil-Chips aus demo.profile (Top-Kategorien + Budget) */
  profileChips?: boolean
  /** Tagespass-Tipp-Box aus demo.budgetTip (Icon aus feature.icon) */
  budgetTip?: boolean
}

export const FEATURE_COPY: Record<string, FeatureCopy> = {
  // ---------- Inspiration ----------
  'feature:explorer': { titleKey: 'feat_explorer_title', textKey: 'feat_explorer_text', hSize: 24, iconSize: 72 },
  'feature:fame': { titleKey: 'feat_fame_title', textKey: 'feat_fame_text', stat: 'feature', statSize: 64, hSize: 24 },
  'feature:place-info': { titleKey: 'feat_place_info_title', textKey: 'feat_place_info_text', hSize: 24, iconSize: 72 },
  'feature:social-import|insp': {
    titleKey: 'feat_social_import_title',
    textKey: 'feat_social_import_text',
    hSize: 40,
    padding: 32,
    minHeight: 400,
    imgBottomStatic: { w: 160 },
  },
  'feature:social-import': { titleKey: 'feat_social_import_title', textKey: 'feat_social_import_text', hSize: 24 },
  'feature:travel-type': { titleKey: 'feat_travel_type_title', textKey: 'feat_travel_type_text', hSize: 40, padding: 32 },
  'feature:guides': { titleKey: 'feat_guides_title', textKey: 'feat_guides_text', hSize: 24 },
  'feature:trend': { titleKey: 'feat_trend_title', textKey: 'feat_trend_text', hSize: 24, iconSize: 72 },
  // ---------- Planen ----------
  'feature:weather': { titleKey: 'feat_weather_title', textKey: 'feat_weather_text', hSize: 24, iconSize: 48 },
  'feature:crowds': { titleKey: 'feat_crowds_title', textKey: 'feat_crowds_text', hSize: 24 },
  'feature:conflicts': { titleKey: 'feat_conflicts_title', textKey: 'feat_conflicts_text', hSize: 24 },
  'feature:budget': { titleKey: 'feat_budget_title', textKey: 'feat_budget_text', hSize: 24 },
  'feature:group|planen': {
    titleKey: 'feat_group_title',
    textKey: 'feat_group_text',
    hSize: 40,
    padding: '40px 40px 0',
    minHeight: 380,
    imgBottomStatic: { w: 320 },
  },
  'feature:devices': { titleKey: 'feat_devices_title', textKey: 'feat_devices_text', hSize: 24, iconSize: 72 },
  // ---------- Buchen ----------
  'feature:trip-pass': {
    titleKey: 'feat_trip_pass_title',
    textKey: 'feat_trip_pass_text',
    hSize: 40,
    iconSize: 120,
    padding: 40,
    pill: false,
  },
  'feature:group|buchen': {
    titleKey: 'feat_group_booking_title',
    textKey: 'feat_group_booking_text',
    hSize: 40,
    padding: '40px 40px 0',
    minHeight: 400,
    imgBottomStatic: { w: 320 },
    pill: false,
  },
  // ---------- Startseite / alte Konfigurationen (Code bleibt) ----------
  'feature:inspo-board': { titleKey: 'feat_inspo_board_title', textKey: 'feat_inspo_board_text', hSize: 24 },
  'feature:preferences|insp': {
    labelKey: 'feat_preferences_insp_label',
    titleKey: 'feat_preferences_insp_title',
    textKey: 'feat_preferences_text',
    hSize: 26,
    profileChips: true,
  },
  'feature:fixed-anchor': { titleKey: 'feat_fixed_anchor_title', textKey: 'feat_fixed_anchor_text', hSize: 24, iconSize: 72 },
  'feature:breaks': { titleKey: 'feat_breaks_title', textKey: 'feat_breaks_text', stat: 'breaksConfig', statSize: 40, hSize: 24 },
  'feature:clustering': { titleKey: 'feat_clustering_title', textKey: 'feat_clustering_text', hSize: 24, iconSize: 48 },
  'feature:home-base': { titleKey: 'feat_home_base_title', textKey: 'feat_home_base_text', hSize: 24, iconSize: 72 },
  'feature:restrictions': { titleKey: 'feat_restrictions_title', textKey: 'feat_restrictions_text', hSize: 24, iconSize: 72 },
  'feature:transit': { titleKey: 'feat_transit_title', textKey: 'feat_transit_text', hSize: 24, iconSize: { w: 216, h: 72 } },
  'feature:mail-export': { titleKey: 'feat_mail_export_title', textKey: 'feat_mail_export_text', hSize: 24, iconSize: 48 },
  'feature:no-paid-rankings': { titleKey: 'feat_no_paid_rankings_title', textKey: 'feat_no_paid_rankings_text', hSize: 24 },
  'feature:group|business': {
    labelKey: 'feat_group_business_label',
    titleKey: 'feat_group_business_title',
    textKey: 'feat_group_business_text',
    hSize: 28,
    padding: '32px 32px 0',
    imgBottomStatic: { full: true },
  },
  'feature:group': { titleKey: 'feat_group_title', textKey: 'feat_group_text', hSize: 24 },
  'feature:booking': { titleKey: 'feat_booking_title', textKey: 'feat_booking_text', hSize: 24 },
}

/** Copy-Auflösung: erst Slot|Variante, dann Slot-Basis. */
export function featureCopyFor(slot: string, variant?: string): FeatureCopy {
  const specific = variant ? FEATURE_COPY[`${slot}|${variant}`] : undefined
  return specific ?? FEATURE_COPY[slot]
}
