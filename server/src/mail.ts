// Mail-Versand über die Brevo-HTTP-API (transaktional, kein eigener
// Mailserver). Der API-Key liegt NUR auf dem Server (/etc/voyiant.env),
// nie im Repo. fetch ist injizierbar => ohne Netz testbar.
export interface BrevoSender {
  email: string
  name: string
}

export interface BetaOptInMail {
  to: string
  name: string
  confirmUrl: string
  unsubscribeUrl: string
}

export interface BrevoMailPayload {
  sender: BrevoSender
  to: Array<{ email: string; name: string }>
  subject: string
  htmlContent: string
  textContent: string
  tags?: string[]
}

export type BrevoResult = { ok: true } | { ok: false; status?: number }

/** Betreff + HTML + Text der Beta-Bestätigungsmail (Double-Opt-in).
 *  Enthält Bestätigungs- und Abmeldelink; absichtlich schlank. */
export function buildBetaOptInMail(m: BetaOptInMail, sender: BrevoSender): BrevoMailPayload {
  const greeting = m.name ? `Hi ${m.name},` : 'Hi,'
  const html = [
    '<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.6;color:#101114;max-width:520px">',
    `<p style="margin:0 0 16px">${greeting}</p>`,
    '<p style="margin:0 0 16px">bitte bestätige deine E-Mail-Adresse, damit wir dir den Zugang zur Voyiant-Beta schicken können:</p>',
    `<p style="margin:0 0 24px"><a href="${m.confirmUrl}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#2F2CF5;color:#fff;text-decoration:none;font-weight:600">E-Mail-Adresse bestätigen</a></p>`,
    `<p style="margin:0 0 8px;font-size:13px;color:#4A4D57">Falls der Button nicht funktioniert: <a href="${m.confirmUrl}">${m.confirmUrl}</a></p>`,
    `<p style="margin:0 0 24px;font-size:13px;color:#4A4D57">Du bekommst diese Mail, weil du dich auf <a href="https://voyiant.com/#/beta">voyiant.com</a> für die Beta angemeldet hast. Kein Interesse mehr? <a href="${m.unsubscribeUrl}">Abmelden</a> – geht jederzeit.</p>`,
    '<p style="margin:0;font-size:13px;color:#4A4D57">Voyiant · <a href="https://voyiant.com/#/impressum">Impressum</a> · <a href="https://voyiant.com/#/datenschutz">Datenschutz</a></p>',
    '</div>',
  ].join('')
  const text = [
    `${greeting}`,
    '',
    'bitte bestätige deine E-Mail-Adresse, damit wir dir den Zugang zur Voyiant-Beta schicken können:',
    '',
    m.confirmUrl,
    '',
    'Du bekommst diese Mail, weil du dich auf voyiant.com für die Beta angemeldet hast.',
    `Kein Interesse mehr? Abmelden: ${m.unsubscribeUrl} – geht jederzeit.`,
    '',
    'Voyiant · https://voyiant.com',
  ].join('\n')
  return {
    sender,
    to: [{ email: m.to, name: m.name }],
    subject: 'Voyiant: Bitte bestätige deine Beta-Anmeldung',
    htmlContent: html,
    textContent: text,
    tags: ['beta-double-opt-in'],
  }
}

/** Versand über POST https://api.brevo.com/v3/smtp/email. Ohne Key: das
 *  ist ein Konfigurationsfehler der Umgebung – sichtbar, kein Fake-Erfolg. */
export async function sendBrevoMail(
  payload: BrevoMailPayload,
  apiKey: string | undefined,
  doFetch: typeof fetch = fetch,
): Promise<BrevoResult> {
  if (!apiKey) return { ok: false }
  try {
    const res = await doFetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) return { ok: false, status: res.status }
    return { ok: true }
  } catch {
    return { ok: false }
  }
}
