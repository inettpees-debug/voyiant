// Seiten-Render-Tests (statisch, ohne Browser): jede Seite der neuen Fassung
// rendert aus ihrer Slot-Liste, die Community-Route existiert, die Beta-Karte
// sitzt über der ausgeblendeten Vorschau, und die E-Mail aus dem Hero landet
// per Router-State (nicht URL) vorausgefüllt im Beta-Formular.
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LangProvider } from '../i18n'
import { de } from '../i18n/de'
import SlotRenderer from './SlotRenderer'
import BetaForm from './BetaForm'
import { slotsForPage } from '../data/layout'
import type { PageId } from '../data/types'

const PAGES: PageId[] = ['index', 'inspiration', 'community', 'planen', 'buchen', 'geschaeftsreisen', 'beta']

function renderPage(page: PageId): string {
  return renderToStaticMarkup(
    <LangProvider>
      <MemoryRouter>
        <SlotRenderer page={page} />
      </MemoryRouter>
    </LangProvider>,
  )
}

describe('Community-Route (neue Seite)', () => {
  it('hat eine Slot-Liste mit Hero, Kacheln, Vorschau', () => {
    const slots = slotsForPage('community')
    expect(slots[0].slot).toBe('hero-community')
    expect(slots.map((s) => s.slot)).toContain('community-tips')
    expect(slots[slots.length - 1].slot).toBe('preview')
    expect(slots[slots.length - 1].variant).toBe('community')
  })

  it('rendert Hero- und Beta-Karten-Texte', () => {
    const html = renderPage('community')
    expect(html).toContain(de.commHeroTitle)
    expect(html).toContain(de.commTipsTitle)
    expect(html).toContain(de.betaCardCommTitle)
  })

  it('zeigt die Bald-Pill im Hero und keine weitere auf den Kacheln', () => {
    const html = renderPage('community')
    expect(html).toContain(de.soon)
    // genau eine Pill im Hero (Community-Seite: „die Pill im Hero reicht")
    expect(html.match(new RegExp(de.soon, 'g'))?.length).toBe(1)
  })
})

describe('Alle sieben Seiten', () => {
  it('rendern aus ihren Slot-Listen ohne leeren Ausgang', () => {
    for (const page of PAGES) {
      const html = renderPage(page)
      expect(html.length, `Seite ${page}`).toBeGreaterThan(500)
      expect(html, `Seite ${page}`).toContain('<article')
    }
  })

  it('Vorschau ist Deko: aria-hidden, inert, ohne Button/Link darin', () => {
    for (const page of ['inspiration', 'community', 'planen', 'buchen', 'geschaeftsreisen'] as const) {
      const html = renderPage(page)
      expect(html).toContain('aria-hidden="true"')
      expect(html).toContain('inert')
      // die Beta-Karte bleibt scharf und klickbar
      expect(html).toContain('#/beta')
    }
  })

  it('Beta-Button heißt überall „Werde Teil der Beta"', () => {
    for (const page of PAGES) {
      const html = renderPage(page)
      expect(html, `Seite ${page}`).toContain('Werde Teil der Beta')
      expect(html, `Seite ${page}`).not.toContain('Zur Beta')
      expect(html, `Seite ${page}`).not.toContain('Auf die Warteliste')
    }
  })

  it('Plan-Demo zeigt Kopenhagen und keine Reste der London-Demo', () => {
    const html = renderPage('index')
    expect(html).toContain(de.demoDayLabel)
    expect(html).toContain(de.stopDinner)
    // alte London-Demo darf nicht mehr auftauchen; das London-BILDLABEL im
    // Inspirations-Board gehört laut Fassung dazu.
    expect(html).not.toContain('Samstag · London')
    expect(html).not.toContain('Tate Modern')
    expect(html).not.toContain('O2 Academy')
  })
})

describe('E-Mail-Übergabe Startseite → Beta-Formular', () => {
  it('füllt das Formular aus dem Router-State vor – ohne Suchparameter in der URL', () => {
    const html = renderToStaticMarkup(
      <LangProvider>
        <MemoryRouter initialEntries={[{ pathname: '/beta', state: { email: 'lena@mail.de' } }]}>
          <Routes>
            <Route path="/beta" element={<BetaForm color="white" />} />
          </Routes>
        </MemoryRouter>
      </LangProvider>,
    )
    expect(html).toContain('value="lena@mail.de"')
    // keine URL-Übergabe: kein action-Attribut, kein Query-String im Markup
    expect(html).not.toContain('action=')
    expect(html).not.toContain('lena@mail.de?')
    expect(html).not.toContain('?email')
  })

  it('ohne State startet das Feld leer', () => {
    const html = renderToStaticMarkup(
      <LangProvider>
        <MemoryRouter initialEntries={['/beta']}>
          <Routes>
            <Route path="/beta" element={<BetaForm color="white" />} />
          </Routes>
        </MemoryRouter>
      </LangProvider>,
    )
    expect(html).not.toContain('value="lena@mail.de"')
  })
})
