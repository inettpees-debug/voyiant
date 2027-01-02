import express from 'express'
import cors from 'cors'
import { db, initDb } from './db'
import { authRouter } from './routes/auth'
import { tripsRouter } from './routes/trips'
import { betaRouter } from './routes/beta'

const app = express()

// Caddy runs on the same VM and forwards the client IP in X-Forwarded-For.
// Trusting only loopback makes req.ip the real visitor (beta rate limiter),
// while direct callers cannot spoof the header. If api.voyiant.com ever goes
// orange-cloud at Cloudflare, its proxy ranges must be trusted as well.
app.set('trust proxy', 'loopback')

// CORS allowlist from CORS_ORIGINS (comma-separated). Defaults cover local
// dev (vite 5173 + preview 4173); production sets the voyiant.com origins on
// the VM (deploy/SETUP.md).
const corsOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
app.use(cors({ origin: corsOrigins }))
app.use(express.json({ limit: '1mb' }))

app.use('/auth', authRouter)
app.use('/trips', tripsRouter)
app.use('/beta', betaRouter)

app.get('/health', (_req, res) => {
  db.prepare('SELECT 1').get() // throws → request fails if the DB is broken
  res.json({
    status: 'ok',
    service: 'plan-me-travel-server',
    version: process.env.npm_package_version ?? null,
    db: 'ok',
    uptimeSec: Math.round(process.uptime()),
  })
})

const port = Number(process.env.PORT ?? 8787)
initDb()
app.listen(port, () => {
  console.log(`[server] plan-me-travel-server listening on :${port}`)
})
