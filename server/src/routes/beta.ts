import { Router } from 'express'
import { randomUUID, randomBytes } from 'node:crypto'
import { db } from '../db'
import { buildBetaOptInMail, sendBrevoMail, type BrevoSender } from '../mail'

export const betaRouter = Router()

const nowIso = () => new Date().toISOString()

/** Beta signup payload – mirrors the site contract (site/src/api/beta.ts). */
export interface BetaSignup {
  name: string
  email: string
  tripFor: string
  whu: boolean
  updates: boolean
}

interface RawBody {
  name?: unknown
  email?: unknown
  tripFor?: unknown
  whu?: unknown
  updates?: unknown
}

export type SignupRead =
  | { ok: true; signup: BetaSignup }
  | { ok: false; reason: 'invalid-email' | 'invalid-payload' }

/** Pure reader/validator in the readCredentials pattern (auth.ts): unknown
 *  body in, normalized fields out. Name/tripFor get sane length bounds. */
export const readSignup = (body: unknown): SignupRead => {
  const b = (body ?? {}) as RawBody
  if (typeof b.name !== 'string' || typeof b.tripFor !== 'string') return { ok: false, reason: 'invalid-payload' }
  if (typeof b.whu !== 'boolean' || typeof b.updates !== 'boolean') return { ok: false, reason: 'invalid-payload' }
  const name = b.name.trim()
  const tripFor = b.tripFor.trim()
  if (name.length === 0 || name.length > 100) return { ok: false, reason: 'invalid-payload' }
  if (tripFor.length === 0 || tripFor.length > 200) return { ok: false, reason: 'invalid-payload' }
  const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, reason: 'invalid-email' }
  return { ok: true, signup: { name, email, tripFor, whu: b.whu, updates: b.updates } }
}

/**
 * Minimal in-memory per-IP limiter for the public form: `max` requests per
 * `windowMs`, clock injectable for tests. Blocked attempts do not extend the
 * window. State dies with the process – fine at beta scale; real rate
 * limiting belongs to the deployment (B0, see README open points).
 */
export function makeRateLimiter(max: number, windowMs: number, now: () => number = Date.now) {
  const hits = new Map<string, number[]>()
  return {
    allow(key: string): boolean {
      const t = now()
      const recent = (hits.get(key) ?? []).filter((ts) => t - ts < windowMs)
      if (recent.length >= max) {
        hits.set(key, recent)
        return false
      }
      recent.push(t)
      hits.set(key, recent)
      return true
    },
  }
}

// ---------- Double-Opt-in (Brevo) + Abmeldung ----------

const limiter = makeRateLimiter(5, 15 * 60_000)

/** Bestätigungstoken: 24 Bytes hex, URL-sicher, ohne ratbare Struktur.
 *  rand injizierbar für Tests. */
export function makeToken(rand: () => Buffer = () => randomBytes(24)): string {
  return rand().toString('hex')
}

/** Reine Entscheidung für bekannte Adressen: bekommt die Adresse erneut eine
 *  Bestätigungsmail (frischer Token), oder bleibt sie still?
 *  - pending:      Token erneuern, Mail erneut senden (Link kann verloren sein)
 *  - unsubscribed: Person meldet sich bewusst neu an -> wieder Double-Opt-in
 *  - confirmed:    still (keine Mail, keine Probe – siehe Silent-dedupe) */
export function decideOnKnown(status: string): 'resend' | 'silent' {
  return status === 'confirmed' ? 'silent' : 'resend'
}

/** Mail-Absender aus der Env (Default: noreply@voyiant.com). */
function senderFromEnv(): BrevoSender {
  return {
    email: process.env.BREVO_SENDER_EMAIL ?? 'noreply@voyiant.com',
    name: process.env.BREVO_SENDER_NAME ?? 'Voyiant',
  }
}

/** Öffentliche Basis-URL der Links (Default: Produktiv-Domain). */
const betaBaseUrl = () => process.env.BETA_BASE_URL ?? 'https://api.voyiant.com'

/** Versand der Double-Opt-in-Mail. Ohne BREVO_API_KEY (Dev) wird sichtbar
 *  protokolliert statt getäuscht: die Anmeldung ist gespeichert, die Mail
 *  fehlt. Der Key selbst erscheint nie im Log. */
async function sendOptInMail(signup: BetaSignup, token: string): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY
  if (!apiKey) {
    console.warn('[beta] BREVO_API_KEY fehlt – Bestätigungsmail nicht gesendet (Anmeldung gespeichert)')
    return
  }
  const payload = buildBetaOptInMail(
    {
      to: signup.email,
      name: signup.name,
      confirmUrl: `${betaBaseUrl()}/beta/confirm/${token}`,
      unsubscribeUrl: `${betaBaseUrl()}/beta/unsubscribe/${token}`,
    },
    senderFromEnv(),
  )
  const result = await sendBrevoMail(payload, apiKey)
  if (!result.ok) console.warn('[beta] Bestätigungsmail fehlgeschlagen', result.status ?? 'net')
}

/** Winzige HTML-Antwort für die Bestätigungs-/Abmeldelinks (direkter
 *  Browser-Aufruf, kein CORS nötig). Keine Geheimnisse, nur Text. */
function htmlPage(title: string, body: string): string {
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>
  body{margin:0;font-family:-apple-system,'Segoe UI',Roboto,sans-serif;background:#EDF6FF;color:#101114;display:flex;min-height:100vh;align-items:center;justify-content:center}
  .card{background:#fff;border-radius:24px;padding:40px;max-width:420px;margin:24px;box-shadow:0 14px 30px rgba(16,17,20,.14)}
  h1{font-size:26px;margin:0 0 12px}p{line-height:1.6;margin:0 0 16px;color:#4A4D57}
  a{color:#2F2CF5}
  </style></head><body><div class="card">${body}<p style="font-size:13px;margin:0"><a href="https://voyiant.com/">voyiant.com</a></p></div></body></html>`
}

betaRouter.post('/signup', (req, res) => {
  if (!limiter.allow(req.ip ?? 'unknown')) {
    res.status(429).json({ error: 'rate-limited' })
    return
  }
  const read = readSignup(req.body)
  if (!read.ok) {
    res.status(400).json({ error: read.reason })
    return
  }
  const { signup } = read
  // Silent dedupe: a second signup with a known email also gets { ok: true }
  // so nobody can probe which addresses are on the list. Pending und
  // unsubscribed bekommen einen frischen Token + erneute Bestätigungsmail.
  const known = db.prepare('SELECT id, status FROM beta_signups WHERE email = ?').get(signup.email) as
    | { id: string; status: string }
    | undefined
  const token = makeToken()
  if (!known) {
    db.prepare(
      `INSERT INTO beta_signups (id, email, name, trip_for, whu, updates, created_at, status, status_at, token)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', '', ?)`,
    ).run(
      randomUUID(),
      signup.email,
      signup.name,
      signup.tripFor,
      signup.whu ? 1 : 0,
      signup.updates ? 1 : 0,
      nowIso(),
      token,
    )
    void sendOptInMail(signup, token)
  } else if (decideOnKnown(known.status) === 'resend') {
    db.prepare('UPDATE beta_signups SET status = ?, status_at = ?, token = ? WHERE id = ?').run(
      'pending',
      nowIso(),
      token,
      known.id,
    )
    void sendOptInMail(signup, token)
  }
  res.json({ ok: true })
})

/** GET /beta/confirm/:token – Double-Opt-in. Unbekannte/verbrauchte Tokens
 *  bekommen dieselbe neutrale Seite (keine Adress-Probe). */
betaRouter.get('/confirm/:token', (req, res) => {
  const token = String(req.params.token ?? '')
  const row = db
    .prepare("SELECT id FROM beta_signups WHERE token = ? AND status = 'pending'")
    .get(token) as { id: string } | undefined
  if (row) {
    // Token bleibt bestehen: der Abmeldelink derselben Mail braucht ihn noch.
    db.prepare("UPDATE beta_signups SET status = 'confirmed', status_at = ? WHERE id = ?").run(
      nowIso(),
      row.id,
    )
    res
      .header('content-type', 'text/html; charset=utf-8')
      .send(
        htmlPage(
          'E-Mail bestätigt',
          '<h1>Bestätigt – danke!</h1><p>Du stehst auf der Beta-Liste. Wir melden uns, sobald dein Platz frei ist.</p>',
        ),
      )
    return
  }
  res
    .header('content-type', 'text/html; charset=utf-8')
    .send(
      htmlPage(
        'Link geprüft',
        '<h1>Dieser Link ist nicht mehr gültig.</h1><p>Er wurde schon benutzt oder die Anmeldung existiert nicht (mehr). Falls du dich gerade neu angemeldet hast, schau in dein Postfach – dort liegt die aktuelle Mail.</p>',
      ),
    )
})

/** GET /beta/unsubscribe/:token – Abmeldung (Link in jeder Beta-Mail). */
betaRouter.get('/unsubscribe/:token', (req, res) => {
  const token = String(req.params.token ?? '')
  const row = db.prepare('SELECT id FROM beta_signups WHERE token = ?').get(token) as
    | { id: string }
    | undefined
  if (row) {
    db.prepare("UPDATE beta_signups SET status = 'unsubscribed', status_at = ?, token = NULL WHERE id = ?").run(
      nowIso(),
      row.id,
    )
    res
      .header('content-type', 'text/html; charset=utf-8')
      .send(
        htmlPage(
          'Abgemeldet',
          '<h1>Du wurdest abgemeldet.</h1><p>Du bekommst keine Mails zur Beta mehr. Wenn du es dir anders überlegst, kannst du dich jederzeit neu anmelden.</p>',
        ),
      )
    return
  }
  res
    .header('content-type', 'text/html; charset=utf-8')
    .send(
      htmlPage(
        'Link geprüft',
        '<h1>Dieser Link ist nicht mehr gültig.</h1><p>Er wurde schon benutzt oder die Anmeldung existiert nicht (mehr).</p>',
      ),
    )
})
