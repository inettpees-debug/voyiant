// Layout: Seiten werden aus Slot-Listen gerendert, nicht als feste Bäume.
// Startseite (index) kommt 1:1 aus data/layout.json (raw/layout.json).
// Die Unterseiten stehen hier im selben Slot-Format als kuratierte Startwerte
// (Fassung „Private Reisen", 23.12.2026): Hero, kurze Kacheln, geblurrte
// Vorschau (span 12) mit scharfer Beta-Karte darüber.
// Reihenfolge und Größen kann ein Algorithmus später überschreiben.
import type { ColorToken, LayoutSlot, UserContext } from './types'

import rawLayout from './raw/layout.json'

/**
 * Site-Nutzerkontext fürs Event-Ranking, ausgeloggt (Demo). Eingeloggt liefert
 * B2/Profil dieselbe Struktur. Deutsch-first => DACH als Start-Region.
 */
export const defaultUser: UserContext = { region: 'DACH', interests: [] }

/** Startseite: exakt die 7 Kacheln aus layout.json. */
export const indexSlots: LayoutSlot[] = (rawLayout.pages.index as LayoutSlot[]).map(
  (s) => ({ ...s, color: s.color as ColorToken }),
)

/** Slot-Liste einer Seite; index aus layout.json, Rest kuratiert nach Fassung. */
export const pageSlots: Record<string, LayoutSlot[]> = {
  index: indexSlots,

  // /inspiration – Hero, Entdecken, Ortsinfo, Reel-Import, Reisetyp,
  // Guides, Trend, Vorschau (Inspirations-Board mit 6 Pixel-Bildern)
  inspiration: [
    { slot: 'hero-inspiration', span: 5, color: 'primary' },
    { slot: 'feature:explorer', span: 4, color: 'white' },
    { slot: 'feature:place-info', span: 3, color: 'accent' },
    { slot: 'feature:social-import', span: 5, color: 'white', variant: 'insp', assets: ['telefon'] },
    { slot: 'feature:travel-type', span: 7, color: 'wine' },
    { slot: 'feature:guides', span: 8, color: 'primary', assets: ['london', 'paris'] },
    { slot: 'feature:trend', span: 4, color: 'white' },
    { slot: 'preview', span: 12, color: 'white', variant: 'inspo' },
  ],

  // /community (neue Seite, alles Zukunft – die Pill im Hero reicht)
  community: [
    { slot: 'hero-community', span: 5, color: 'primary' },
    { slot: 'community-tips', span: 4, color: 'white' },
    { slot: 'community-routes', span: 3, color: 'accent' },
    { slot: 'community-feedback', span: 4, color: 'white' },
    { slot: 'community-share', span: 5, color: 'wine' },
    { slot: 'community-travel', span: 3, color: 'white' },
    { slot: 'preview', span: 12, color: 'white', variant: 'community' },
  ],

  // /planen – Hero, Wetter, Stoßzeiten, Konflikte, Budget,
  // Gemeinsam planen (Bald), Reisen dabeihaben (Bald), Vorschau (Tagesplan)
  planen: [
    { slot: 'hero-planen', span: 7, color: 'wine' },
    { slot: 'feature:weather', span: 5, color: 'white' },
    { slot: 'feature:crowds', span: 4, color: 'white' },
    { slot: 'feature:conflicts', span: 4, color: 'accent' },
    { slot: 'feature:budget', span: 4, color: 'white' },
    { slot: 'feature:group', span: 8, color: 'primary', variant: 'planen', assets: ['gruppe'] },
    { slot: 'feature:devices', span: 4, color: 'white' },
    { slot: 'preview', span: 12, color: 'white', variant: 'planen' },
  ],

  // /buchen – Hero (Pill reicht), Trip Pass, Gruppe, Vorschau (Trip-Pass-Karte)
  buchen: [
    { slot: 'hero-buchen', span: 7, color: 'primary' },
    { slot: 'feature:trip-pass', span: 5, color: 'wine', assets: ['ticket'] },
    { slot: 'feature:group', span: 12, color: 'white', variant: 'buchen', assets: ['gruppe'] },
    { slot: 'preview', span: 12, color: 'white', variant: 'buchen' },
  ],

  // /geschaeftsreisen – Hero, Abend, dynamische Event-Liste, Vorschau (Wochenplan)
  geschaeftsreisen: [
    { slot: 'hero-business', span: 7, color: 'primary' },
    { slot: 'business-abend', span: 5, color: 'accent', assets: ['ticket'] },
    { slot: 'event-list', span: 12, color: 'white' },
    { slot: 'preview', span: 12, color: 'white', variant: 'business' },
  ],

  // /beta – Hero, Formular, Kostenlos, Echte Reise, Feedback, FAQ, WHU
  beta: [
    { slot: 'hero-beta', span: 7, color: 'primary' },
    { slot: 'beta-form', span: 5, color: 'white', assets: ['ticket'] },
    { slot: 'beta-free', span: 3, color: 'white' },
    { slot: 'beta-trip', span: 5, color: 'white', assets: ['koffer'] },
    { slot: 'beta-feedback', span: 4, color: 'accent', assets: ['blog'] },
    { slot: 'beta-faq', span: 8, color: 'white' },
    { slot: 'whu', span: 4, color: 'primary', variant: 'beta' },
  ],
}

/** Slots einer Seite (index = layout.json, Rest kuratiert). */
export function slotsForPage(page: string): LayoutSlot[] {
  return pageSlots[page] ?? []
}
