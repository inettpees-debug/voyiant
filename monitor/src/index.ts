// Uptime-Monitor für api.voyiant.com als Cloudflare Worker mit Cron-Trigger
// (alle 5 Minuten). Läuft außerhalb der Hetzner-VM – genau der Punkt: fällt
// die VM aus, meldet DER Worker den Ausfall per Brevo-Mail.
// Kosten: 0 € (Cron Triggers + KV im Workers-Free-Tier).
// Secrets/Bindings (nie im Repo):
//   - Secret BREVO_API_KEY  (wrangler secret put BREVO_API_KEY)
//   - Binding  MONITOR_KV   (wrangler kv namespace create + wrangler.jsonc)
//   - Var      ALERT_TO     (Empfänger, steht offen in wrangler.jsonc –
//                            die Adresse ist ohnehin öffentliches Impressum)

export interface Env {
  BREVO_API_KEY: string
  ALERT_TO: string
  MONITOR_KV: KVNamespace
}

const HEALTH_URL = 'https://api.voyiant.com/health'
const STATE_KEY = 'down_since'

async function isUp(doFetch: typeof fetch): Promise<boolean> {
  try {
    const res = await doFetch(HEALTH_URL, { signal: AbortSignal.timeout(10_000) })
    return res.ok
  } catch {
    return false
  }
}

async function sendAlert(env: Env, subject: string, body: string, doFetch: typeof fetch): Promise<void> {
  if (!env.BREVO_API_KEY) {
    console.error('[monitor] BREVO_API_KEY fehlt – keine Ausfall-Mail möglich')
    return
  }
  await doFetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: 'noreply@voyiant.com', name: 'Voyiant Monitor' },
      to: [{ email: env.ALERT_TO }],
      subject,
      textContent: body,
      tags: ['uptime-monitor'],
    }),
  })
}

export default {
  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    const up = await isUp(fetch)
    const downSince = await env.MONITOR_KV.get(STATE_KEY)

    if (!up && downSince === null) {
      // Übergang erreichbar -> ausgefallen: einmal melden, dann still bleiben
      const now = new Date().toISOString()
      await env.MONITOR_KV.put(STATE_KEY, now)
      ctx.waitUntil(
        sendAlert(
          env,
          'Voyiant: api.voyiant.com ist ausgefallen',
          `Der Health-Check ${HEALTH_URL} schlägt fehl (seit ${now}).\nDer Monitor prüft weiter alle 5 Minuten und meldet, sobald die API wieder da ist.\n\nVoyiant Monitor`,
          fetch,
        ),
      )
      return
    }
    if (up && downSince !== null) {
      // Übergang ausgefallen -> erreichbar: Recovery melden, Zustand löschen
      await env.MONITOR_KV.delete(STATE_KEY)
      ctx.waitUntil(
        sendAlert(
          env,
          'Voyiant: api.voyiant.com ist wieder erreichbar',
          `Der Health-Check ${HEALTH_URL} ist wieder grün (war seit ${downSince} rot).\n\nVoyiant Monitor`,
          fetch,
        ),
      )
    }
  },
}
