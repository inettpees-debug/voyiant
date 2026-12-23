/**
 * E-Mail-Übergabe Startseite → Beta-Formular (rein, testbar).
 *
 * Die Hero-Eingabe reist per React-Router-State nach /beta – bewusst NICHT
 * über die URL: Adressen gehören nicht in Adresszeile, Historie oder Logs.
 * `state` kommt von useLocation() und ist unbekannter Form; dieser Reader
 * validiert und kappt alles, was kein String ist.
 */
export interface BetaNavState {
  email?: string
}

export function readEmailFromState(state: unknown): string {
  if (typeof state !== 'object' || state === null) return ''
  const email = (state as BetaNavState).email
  return typeof email === 'string' ? email.trim() : ''
}
