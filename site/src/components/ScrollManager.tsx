import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * Scroll-Verhalten beim Routenwechsel (HashRouter):
 * - Neue Navigation (PUSH/REPLACE): Seite startet oben – neue Seiten öffnen
 *   mitten im Inhalt ist ein Bug, kein Feature.
 * - Zurück/Vorwärts (POP): die zuletzt gespeicherte Position der Ziel-Route
 *   wird wiederhergestellt, so weit vorhanden.
 *
 * Positionen werden pro Pfad (max. 20, FIFO) in einer Map gemerkt; die Map
 * lebt im Modul und übersteht so Remounts dieses Komponenten.
 */
const SCROLL_MEMORY = 20
const positions = new Map<string, number>()

/** Einmalig: Browser-Restore abschalten, sonst wetteifert history.scrollRestoration
 *  mit unserer Wiederherstellung auf POP. */
try {
  if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual'
  }
} catch {
  // nicht kritisch – dann greifen nur unsere scrollTo-Aufrufe
}

export default function ScrollManager() {
  const { pathname } = useLocation()
  const navType = useNavigationType()
  const prevPath = useRef<string | null>(null)

  useEffect(() => {
    // Position der Route speichern, die wir gerade verlassen …
    if (prevPath.current != null && prevPath.current !== pathname) {
      if (positions.size >= SCROLL_MEMORY) {
        const oldest = positions.keys().next().value
        if (oldest != null) positions.delete(oldest)
      }
      positions.set(prevPath.current, window.scrollY)
    }
    prevPath.current = pathname

    // … und die Ziel-Route ansteuern: POP stellt wieder her, sonst nach oben.
    const target = navType === 'POP' ? (positions.get(pathname) ?? 0) : 0
    positions.delete(pathname)
    window.scrollTo(0, target)
  }, [pathname, navType])

  return null
}
