import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/ui/Icon'
import { useAuth } from '../../contexts/AuthContext'
import type { Role } from '../../types/User'

type ProfileTab = { key: Role; label: string }

const PROFILES: ProfileTab[] = [
  { key: 'corretor', label: 'Corretor' },
  { key: 'backoffice', label: 'Backoffice STG' },
  { key: 'admin', label: 'Administrador' },
]

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [activeProfile, setActiveProfile] = useState<Role>('corretor')
  const [email, setEmail] = useState('gean@intactseguros.com.br')
  const [password, setPassword] = useState('••••••••••')
  const [showPass, setShowPass] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const ok = await login(email, password, activeProfile)
      if (ok) navigate('/dashboard')
      else setError('Credenciais inválidas. Tente novamente.')
    } catch {
      setError('Erro ao conectar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'grid',
      gridTemplateColumns: '1.15fr 1fr',
      overflow: 'hidden',
      fontFamily: 'var(--font-sans)',
    }}>
      {/* ─── LEFT PANEL ─── */}
      <div style={{
        background: 'var(--stg-navy-800)',
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
        padding: '64px 80px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}>
        {/* Ambient glow */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <div style={{
            position: 'absolute', top: '-160px', right: '-160px',
            width: '640px', height: '640px',
            background: 'radial-gradient(circle, rgba(75,123,245,0.3) 0%, transparent 55%)',
          }} />
          <div style={{
            position: 'absolute', bottom: '-240px', left: '-80px',
            width: '560px', height: '560px',
            background: 'radial-gradient(circle, rgba(75,123,245,0.12) 0%, transparent 60%)',
          }} />
          <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.04 }}>
            <defs>
              <pattern id="loginGrid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#fff" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#loginGrid)" />
          </svg>
        </div>

        {/* Logo */}
        <img
          src="/assets/logo-stg-white.png"
          alt="STG Seguros"
          style={{ height: '40px', width: 'auto', maxWidth: '140px', objectFit: 'contain', objectPosition: 'left center', position: 'relative' }}
        />

        {/* Editorial headline */}
        <div style={{ position: 'relative', maxWidth: '680px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '10px',
            padding: '6px 14px',
            background: 'rgba(75,123,245,0.18)',
            border: '1px solid rgba(75,123,245,0.35)',
            borderRadius: '100px',
            marginBottom: '36px',
          }}>
            <span style={{ width: '6px', height: '6px', background: 'var(--stg-blue-500)', borderRadius: '50%' }} />
            <span style={{ fontSize: '11px', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--stg-blue-400)', fontWeight: 700 }}>
              Portal do Corretor
            </span>
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(48px, 5.5vw, 82px)',
            fontWeight: 800,
            letterSpacing: '-0.045em',
            lineHeight: 0.98,
            margin: 0,
            color: '#fff',
          }}>
            Do primeiro clique <br />
            <span style={{ fontWeight: 500, color: 'rgba(255,255,255,0.5)' }}>até a apólice</span> <br />
            emitida.
          </h1>

          <p style={{
            fontSize: '16px',
            color: 'rgba(255,255,255,0.65)',
            maxWidth: '480px',
            marginTop: '28px',
            lineHeight: 1.6,
            fontWeight: 400,
          }}>
            RC Ambiental, Transportes, Vida & AP — todos os produtos STG em uma experiência única, feita para o dia-a-dia da corretora.
          </p>
        </div>

        {/* Proof strip */}
        <div style={{ position: 'relative', display: 'flex', gap: '48px' }}>
          {[
            { n: '4.200+', l: 'Corretores parceiros' },
            { n: 'R$ 148M', l: 'Prêmio anual · 2025' },
            { n: '24/7', l: 'Portal disponível' },
          ].map((s, i) => (
            <div key={i}>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '36px',
                fontWeight: 700,
                letterSpacing: '-0.03em',
                lineHeight: 1,
                color: '#fff',
                fontFeatureSettings: '"tnum"',
              }}>
                {s.n}
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '5px', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600 }}>
                {s.l}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── RIGHT PANEL ─── */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '64px 100px',
        position: 'relative',
        background: '#fff',
        overflowY: 'auto',
      }}>
        {/* Top-right helper */}
        <div style={{ position: 'absolute', top: '36px', right: '48px', fontSize: '13px', color: 'var(--text-secondary)' }}>
          Ainda não é parceiro?{' '}
          <a href="#" style={{ color: 'var(--stg-blue-500)', fontWeight: 600, textDecoration: 'none' }}>Cadastre-se</a>
        </div>

        <form onSubmit={handleSubmit} style={{ maxWidth: '400px', width: '100%' }}>
          <div className="eyebrow" style={{ marginBottom: '12px' }}>Acesse sua conta</div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '42px',
            fontWeight: 700,
            letterSpacing: '-0.035em',
            lineHeight: 1.05,
            margin: 0,
            color: 'var(--text-primary)',
          }}>
            Bem-vindo <br />
            <span style={{ color: 'var(--text-muted)' }}>de volta.</span>
          </h2>

          {/* Segmented perfil */}
          <div style={{ marginTop: '36px', marginBottom: '24px' }}>
            <div style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '8px' }}>
              Perfil de acesso
            </div>
            <div className="segmented">
              {PROFILES.map(p => (
                <button
                  key={p.key}
                  type="button"
                  className={`segmented__item ${activeProfile === p.key ? 'is-active' : ''}`}
                  onClick={() => setActiveProfile(p.key)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field" style={{ marginBottom: '16px' }}>
            <label className="field__label">Usuário ou e-mail</label>
            <input
              className="field__input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="seu@email.com.br"
              autoComplete="email"
            />
          </div>

          <div className="field" style={{ marginBottom: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="field__label">Senha</label>
              <a href="#" style={{ fontSize: '12px', color: 'var(--stg-blue-500)', fontWeight: 500, textDecoration: 'none' }}>
                Esqueci minha senha
              </a>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPass ? 'text' : 'password'}
                className="field__input"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                style={{ paddingRight: '44px' }}
              />
              <button
                type="button"
                onClick={() => setShowPass(v => !v)}
                style={{
                  position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 0, color: 'var(--text-muted)', cursor: 'pointer',
                  padding: '6px', display: 'grid', placeItems: 'center',
                }}
              >
                <Icon name="eye" size={16} />
              </button>
            </div>
          </div>

          {/* Remember me */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '22px', marginTop: '14px' }}>
            <div
              onClick={() => setRememberMe(v => !v)}
              style={{
                width: '20px', height: '20px', borderRadius: '5px',
                background: rememberMe ? 'var(--stg-navy-800)' : 'transparent',
                border: rememberMe ? 'none' : '1.5px solid var(--border-strong)',
                display: 'grid', placeItems: 'center', flexShrink: 0, cursor: 'pointer',
              }}
            >
              {rememberMe && <Icon name="check" size={12} style={{ color: '#fff' }} />}
            </div>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => setRememberMe(v => !v)}>
              Manter conectado neste dispositivo por 30 dias
            </span>
          </div>

          {error && (
            <div style={{
              padding: '10px 14px', background: 'var(--coral-50)', border: '1px solid var(--coral-100)',
              borderRadius: 'var(--r-md)', color: 'var(--coral-700)', fontSize: '13px', marginBottom: '16px',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn--accent btn--lg"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Entrando...' : 'Entrar no portal'}
            {!loading && <Icon name="arrowRight" size={15} />}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', margin: '24px 0' }}>
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600 }}>ou</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
          </div>

          <button type="button" className="btn btn--ghost" style={{ width: '100%', justifyContent: 'center' }}>
            <Icon name="shield" size={16} /> Entrar com certificado digital
          </button>

          {/* Legal */}
          <div style={{ marginTop: '40px', fontSize: '11.5px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Ao acessar, você concorda com os{' '}
            <a href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'underline' }}>Termos de uso</a>
            {' '}e a{' '}
            <a href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'underline' }}>Política de privacidade</a>
            {' '}da STG Seguros. SUSEP · Processo 15414.901011/2024-53.
          </div>
        </form>
      </div>
    </div>
  )
}
