import { mkdtempSync } from 'node:fs'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import express from 'express'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// Eigene Wegwerf-DB: DATA_DIR muss gesetzt sein, bevor db.ts geladen wird.
process.env.DATA_DIR = mkdtempSync(join(tmpdir(), 'voyiant-beta-'))
delete process.env.BREVO_API_KEY

let server: Server
let base: string
let db: typeof import('../db').db

beforeAll(async () => {
  const dbModule = await import('../db')
  const { betaRouter } = await import('./beta')
  dbModule.initDb()
  db = dbModule.db
  const app = express()
  app.use(express.json())
  app.use('/beta', betaRouter)
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/beta`
})

afterAll(() => {
  server.close()
  db.close()
})

const row = () =>
  db.prepare('SELECT status, token FROM beta_signups WHERE email = ?').get('lena@mail.de') as {
    status: string
    token: string | null
  }

describe('Beta-Links aus der Bestätigungsmail', () => {
  it('Abmeldelink funktioniert auch nach der Bestätigung', async () => {
    await fetch(`${base}/signup`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Lena', email: 'lena@mail.de', tripFor: 'allein', whu: false, updates: true }),
    })
    const token = row().token
    expect(row().status).toBe('pending')

    await fetch(`${base}/confirm/${token}`)
    expect(row().status).toBe('confirmed')

    const res = await fetch(`${base}/unsubscribe/${token}`)
    expect(await res.text()).toContain('Du wurdest abgemeldet')
    expect(row().status).toBe('unsubscribed')

    // Der alte Bestätigungslink darf die Abmeldung nicht rückgängig machen.
    await fetch(`${base}/confirm/${token}`)
    expect(row().status).toBe('unsubscribed')
  })
})
