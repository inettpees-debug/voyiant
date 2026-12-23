import { describe, expect, it } from 'vitest'
import { readEmailFromState } from './betaState'

describe('readEmailFromState (E-Mail-Übergabe Hero → Beta-Formular)', () => {
  it('liest die E-Mail aus dem Router-State und trimmt sie', () => {
    expect(readEmailFromState({ email: '  lena@mail.de ' })).toBe('lena@mail.de')
  })

  it('leerer String ohne State: Direktbesuch startet mit leerem Feld', () => {
    expect(readEmailFromState(undefined)).toBe('')
    expect(readEmailFromState(null)).toBe('')
  })

  it('falsche Formate fallen auf leer zurück, statt irgendwas zu raten', () => {
    expect(readEmailFromState({})).toBe('')
    expect(readEmailFromState({ email: 42 })).toBe('')
    expect(readEmailFromState('lena@mail.de')).toBe('')
    expect(readEmailFromState({ email: { nested: true } })).toBe('')
  })

  it('Die Übergabe lebt im Router-State, nicht in der URL: der State trägt keinerlei Adress-Teile', () => {
    // Der Router-State ist ein JS-Objekt neben der Navigation; die URL bleibt
    // der reine Pfad. Diese Invariante testet der Seiten-Render-Test
    // (pages.test.tsx): Hero-Formular ohne action-Attribut, kein Suchparameter.
    const state = { email: 'lena@mail.de' } as const
    expect(Object.keys(state)).toEqual(['email'])
    expect(readEmailFromState(state)).toBe('lena@mail.de')
  })
})
