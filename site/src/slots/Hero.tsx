import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useT } from '../i18n'
import Button from '../components/Button'
import Tile from '../components/Tile'
import type { ColorToken } from '../data/types'

/** Startseiten-Hero: Ultramarin, Viertelkreis-Sonne, gestrichelte Route,
 *  Beta-Anmelde-Formular. Die eingegebene E-Mail geht per Router-State an
 *  /beta (nie in die URL) und füllt dort das Formular vor. */
export default function Hero({ color }: { color: ColorToken | null }) {
  const { t } = useT()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    navigate('/beta', { state: { email: email.trim() } })
  }

  return (
    <Tile
      span={8}
      color={color}
      style={{
        padding: '56px 48px 48px',
        minHeight: 520,
        justifyContent: 'flex-end',
        gap: 22,
      }}
    >
      <div className="hero-sun" aria-hidden="true" />
      {/* gestrichelte Route mit zwei Punkten (weiß + gelb) */}
      <svg
        className="hero-route"
        aria-hidden="true"
        width="360"
        height="100"
        viewBox="0 0 360 100"
        fill="none"
        style={{ position: 'absolute', top: 14, right: 150 }}
      >
        <path
          d="M10 80 C 90 78, 130 40, 200 40 S 320 16, 350 6"
          stroke="#FFFFFF"
          strokeOpacity="0.6"
          strokeWidth="2.5"
          strokeDasharray="2 10"
          strokeLinecap="round"
        />
        <circle cx="10" cy="80" r="7" fill="#FFFFFF" />
        <circle cx="200" cy="40" r="7" fill="var(--gelb)" />
      </svg>
      <span className="label">{t('heroLabel')}</span>
      <h1 className="hero-h" style={{ maxWidth: 660 }}>
        {t('heroH1')}
      </h1>
      <p className="muted hero-text" style={{ margin: 0, fontSize: 18, maxWidth: 520 }}>
        {t('heroText')}
      </p>
      {/* Absenden (Enter wie Button) führt zur Beta-Seite; die E-Mail reist
          im Router-State mit und wird dort vorausgefüllt. */}
      <form className="hero-form" onSubmit={onSubmit}>
        <label htmlFor="hero-mail" className="visually-hidden">
          {t('heroMailLabel')}
        </label>
        <input
          id="hero-mail"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('heroMailPlaceholder')}
        />
        <Button variant="accent" size="lg" type="submit">
          {t('heroCta')}
        </Button>
      </form>
    </Tile>
  )
}
