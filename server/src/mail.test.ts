import { describe, expect, it, vi } from 'vitest'
import { buildBetaOptInMail, sendBrevoMail, type BrevoMailPayload } from './mail'

const sender = { email: 'noreply@voyiant.com', name: 'Voyiant' }

describe('buildBetaOptInMail (Double-Opt-in-Mail)', () => {
  it('enthält Bestätigungs- und Abmeldelink, Empfänger und Absender', () => {
    const m = buildBetaOptInMail(
      {
        to: 'lena@mail.de',
        name: 'Lena',
        confirmUrl: 'https://api.voyiant.com/beta/confirm/abc123',
        unsubscribeUrl: 'https://api.voyiant.com/beta/unsubscribe/abc123',
      },
      sender,
    )
    expect(m.subject).toContain('bestätige')
    expect(m.to).toEqual([{ email: 'lena@mail.de', name: 'Lena' }])
    expect(m.sender).toEqual(sender)
    expect(m.htmlContent).toContain('https://api.voyiant.com/beta/confirm/abc123')
    expect(m.htmlContent).toContain('https://api.voyiant.com/beta/unsubscribe/abc123')
    expect(m.textContent).toContain('https://api.voyiant.com/beta/confirm/abc123')
    expect(m.textContent).toContain('Abmelden')
  })

  it('grüßt ohne Namen neutral', () => {
    const m = buildBetaOptInMail(
      { to: 'a@b.de', name: '', confirmUrl: 'c', unsubscribeUrl: 'u' },
      sender,
    )
    expect(m.htmlContent).toContain('Hi,')
    expect(m.textContent).toContain('Hi,')
  })
})

describe('sendBrevoMail', () => {
  const payload: BrevoMailPayload = {
    sender,
    to: [{ email: 'lena@mail.de', name: 'Lena' }],
    subject: 'Test',
    htmlContent: '<p>Test</p>',
    textContent: 'Test',
  }

  it('ohne API-Key: ehrlicher Fehlschlag statt Fake-Versand', async () => {
    const fetchMock = vi.fn()
    const result = await sendBrevoMail(payload, undefined, fetchMock as unknown as typeof fetch)
    expect(result).toEqual({ ok: false })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('mit Key: POST an die Brevo-API mit api-key-Header', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }))
    const result = await sendBrevoMail(payload, 'xkeysib-secret', fetchMock as unknown as typeof fetch)
    expect(result).toEqual({ ok: true })
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://api.brevo.com/v3/smtp/email')
    expect(init.method).toBe('POST')
    expect(init.headers).toMatchObject({ 'api-key': 'xkeysib-secret' })
    expect(JSON.parse(String(init.body)).subject).toBe('Test')
  })

  it('Brevo-Fehler (401) und Netzfehler werden gemeldet, nicht getäuscht', async () => {
    const bad = vi.fn().mockResolvedValue(new Response('nope', { status: 401 }))
    expect(await sendBrevoMail(payload, 'key', bad as unknown as typeof fetch)).toEqual({
      ok: false,
      status: 401,
    })
    const net = vi.fn().mockRejectedValue(new TypeError('fetch failed'))
    expect(await sendBrevoMail(payload, 'key', net as unknown as typeof fetch)).toEqual({ ok: false })
  })
})
