import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useAuth } from '../../contexts/AuthContext'

function ConfigNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const items = [
    { path: '/config/perfil', icon: 'building' as const, label: 'Perfil da corretora' },
    { path: '/config/usuarios', icon: 'users' as const, label: 'Usuários & permissões' },
    { path: '/config/comissionamento', icon: 'commission' as const, label: 'Comissionamento' },
    { path: '/config/seguranca', icon: 'shield' as const, label: 'Segurança' },
    { path: '/config/integracoes', icon: 'link' as const, label: 'Integrações' },
    { path: '/config/notificacoes', icon: 'bell' as const, label: 'Notificações' },
    { path: '/config/faturamento', icon: 'money' as const, label: 'Faturamento STG' },
  ]
  return (
    <div style={{ width: '280px', flexShrink: 0, borderRight: '1px solid var(--border)', background: '#fff', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ padding: '24px 20px 16px', borderBottom: '1px solid var(--border)' }}>
        <div className="eyebrow">Configurações</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, margin: '6px 0 0', letterSpacing: '-0.01em' }}>
          Intact Corretores
        </h2>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
        {items.map((item, i) => {
          const isActive = location.pathname === item.path
          return (
            <div key={i} onClick={() => navigate(item.path)} style={{
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 20px',
              cursor: 'pointer', transition: 'all 0.15s',
              background: isActive ? 'var(--stg-navy-50)' : 'transparent',
              borderLeft: isActive ? '3px solid var(--stg-blue-500)' : '3px solid transparent',
            }}>
              <Icon name={item.icon} size={16} style={{ color: isActive ? 'var(--stg-navy-800)' : 'var(--text-muted)' }} />
              <span style={{ fontSize: '13.5px', fontWeight: isActive ? 600 : 500, color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export { ConfigNav }

export default function ConfigPerfil() {
  const { user } = useAuth()

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={['Configurações', 'Perfil da Corretora']} actions={
          <button className="btn btn--accent btn--sm"><Icon name="save" size={14} /> Salvar alterações</button>
        } />

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          <ConfigNav />

          <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Logo card */}
            <div className="card" style={{ padding: '24px 28px' }}>
              <div className="card__label">Identidade visual</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <div style={{ width: '88px', height: '88px', borderRadius: '16px', border: '1px solid var(--border)', background: 'var(--stg-navy-800)', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
                  <img src="/assets/logo-stg-white.png" alt="" style={{ width: '70px', objectFit: 'contain' }} />
                </div>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 700 }}>Intact Corretores de Seguros LTDA</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>Logo atual da corretora</div>
                  <button className="btn btn--ghost btn--sm" style={{ marginTop: '10px' }}>
                    <Icon name="upload" size={13} /> Alterar logo
                  </button>
                </div>
              </div>
            </div>

            {/* Dados da corretora */}
            <div className="card" style={{ padding: '24px 28px' }}>
              <div className="card__label" style={{ marginBottom: '18px' }}>Dados da corretora</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {[
                  { l: 'Razão social', v: 'Intact Corretores de Seguros LTDA', readonly: false },
                  { l: 'Nome fantasia', v: 'Intact Seguros', readonly: false },
                  { l: 'CNPJ', v: '12.345.678/0001-90', readonly: true },
                  { l: 'Nº SUSEP', v: '10.0218.06', readonly: false },
                ].map((f, i) => (
                  <div key={i} className="field">
                    <label className="field__label">{f.l}</label>
                    <input
                      className={`field__input${f.readonly ? '' : ''}`}
                      defaultValue={f.v}
                      readOnly={f.readonly}
                      style={{ fontFamily: f.l === 'CNPJ' ? 'var(--font-mono)' : 'inherit', background: f.readonly ? 'var(--gray-50)' : '#fff', color: f.readonly ? 'var(--text-muted)' : 'var(--text-primary)' }}
                    />
                    {f.readonly && <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Campo não editável</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Endereço */}
            <div className="card" style={{ padding: '24px 28px' }}>
              <div className="card__label" style={{ marginBottom: '18px' }}>Endereço da sede</div>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                {[
                  { l: 'Logradouro', v: 'Av. Paulista, 1234 — Sala 506' },
                  { l: 'CEP', v: '01310-100' },
                  { l: 'Cidade', v: 'São Paulo' },
                  { l: 'Estado', v: 'SP' },
                ].map((f, i) => (
                  <div key={i} className="field">
                    <label className="field__label">{f.l}</label>
                    <input className="field__input" defaultValue={f.v} />
                  </div>
                ))}
              </div>
            </div>

            {/* Canais */}
            <div className="card" style={{ padding: '24px 28px' }}>
              <div className="card__label" style={{ marginBottom: '18px' }}>Canais de atendimento</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {[
                  { l: 'Telefone', v: '(11) 3456-7890', icon: 'phone' as const },
                  { l: 'WhatsApp', v: '(11) 99876-5432', icon: 'phone' as const },
                  { l: 'E-mail', v: 'contato@intactseguros.com.br', icon: 'mail' as const },
                  { l: 'Website', v: 'https://intactseguros.com.br', icon: 'link' as const },
                ].map((f, i) => (
                  <div key={i} className="field">
                    <label className="field__label">{f.l}</label>
                    <input className="field__input" defaultValue={f.v} />
                  </div>
                ))}
              </div>
            </div>

            {/* Zona de risco */}
            <div style={{ border: '1px solid var(--coral-100)', borderRadius: '14px', padding: '20px 24px', background: 'var(--coral-50)' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--coral-700)', marginBottom: '4px' }}>Zona de risco</div>
              <p style={{ fontSize: '13px', color: 'var(--coral-700)', margin: '0 0 14px', lineHeight: 1.5 }}>
                Esta ação encerra permanentemente a parceria com a STG Seguros. Todos os dados serão mantidos por 5 anos conforme legislação.
              </p>
              <button className="btn btn--destructive btn--sm">Encerrar parceria com a STG</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
