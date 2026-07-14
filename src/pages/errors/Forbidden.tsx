import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/ui/Icon'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../components/ToastProvider'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'

// ─── Descrições contextuais por role ─────────────────────────────────────────

const ROLE_LABEL: Record<string, string> = {
  corretor:   'Corretor',
  backoffice: 'Backoffice',
  admin:      'Administrador',
}

const REQUIRED_ROLE_LABELS: Record<string, string> = {
  backoffice: 'Backoffice ou Administrador',
  admin:      'Administrador',
}

// ─── Modal "Falar com admin" ──────────────────────────────────────────────────

function FalarComAdminModal({ onClose }: { onClose: () => void }) {
  const [mensagem, setMensagem] = useState('')
  const [enviado, setEnviado]   = useState(false)
  const { user } = useAuth()
  const toast = useToast()

  function handleEnviar() {
    if (!mensagem.trim()) return
    setEnviado(true)
    setTimeout(() => {
      toast.success('Solicitação registrada! O administrador será notificado.')
      onClose()
    }, 1200)
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: '#fff', borderRadius: 14, width: '100%', maxWidth: 460,
        boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem', borderBottom: '1px solid #e5e7eb',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10, background: '#eff6ff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon name="message-circle" size={18} color="#1d4ed8" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>
                Solicitar acesso
              </div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>
                Envie uma justificativa para o administrador
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af' }}>
            <Icon name="x" size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '1.5rem' }}>
          {enviado ? (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              gap: '0.75rem', padding: '1.5rem 0', textAlign: 'center',
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%', background: '#f0fdf4',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon name="check-circle" size={28} color="#16a34a" />
              </div>
              <div style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>
                Solicitação registrada!
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', maxWidth: 300 }}>
                O administrador receberá sua solicitação em breve. Você será notificado por e-mail quando houver uma resposta.
              </div>
            </div>
          ) : (
            <>
              <div style={{
                background: '#fafafa', borderRadius: 8, padding: '0.875rem',
                marginBottom: '1.25rem', fontSize: 13, color: '#374151',
              }}>
                <strong>Usuário:</strong> {user?.name} ({ROLE_LABEL[user?.role ?? ''] ?? user?.role})<br />
                <strong>E-mail:</strong> {user?.email}
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
                  Justificativa <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <textarea
                  value={mensagem}
                  onChange={e => setMensagem(e.target.value)}
                  placeholder="Descreva por que você precisa de acesso a esta área e como pretende utilizá-la..."
                  rows={4}
                  style={{
                    width: '100%', padding: '0.625rem 0.75rem', borderRadius: 8,
                    border: '1px solid #d1d5db', fontSize: 13, outline: 'none',
                    resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit',
                  }}
                />
              </div>

              <div style={{
                background: '#fffbeb', border: '1px solid #fde68a',
                borderRadius: 8, padding: '0.75rem',
                fontSize: 12, color: '#92400e',
              }}>
                💡 Esta é uma funcionalidade de demonstração. Em produção, o e-mail seria enviado ao time de administração do STG Portal.
              </div>
            </>
          )}
        </div>

        {!enviado && (
          <div style={{
            padding: '1rem 1.5rem', borderTop: '1px solid #e5e7eb',
            display: 'flex', justifyContent: 'flex-end', gap: '0.75rem',
          }}>
            <button onClick={onClose} style={{
              padding: '0.5rem 1rem', borderRadius: 8, border: '1px solid #d1d5db',
              background: '#fff', color: '#374151', fontSize: 13, cursor: 'pointer',
            }}>
              Cancelar
            </button>
            <button
              onClick={handleEnviar}
              disabled={!mensagem.trim()}
              style={{
                padding: '0.5rem 1.25rem', borderRadius: 8, border: 'none',
                background: mensagem.trim() ? 'var(--stg-navy)' : '#d1d5db',
                color: '#fff', fontSize: 13, fontWeight: 600,
                cursor: mensagem.trim() ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', gap: 6,
                transition: 'background .15s',
              }}
            >
              <Icon name="send" size={13} /> Enviar solicitação
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Página 403 ───────────────────────────────────────────────────────────────

interface ForbiddenProps {
  /** Roles que têm acesso (para descrição contextual) */
  requiredRoles?: readonly string[]
  /** Permissão necessária (para descrição contextual) */
  requiredPerm?: string
  /** Mostrar dentro do layout (com sidebar) ou como página standalone */
  inline?: boolean
}

function ForbiddenContent({ requiredRoles, requiredPerm }: ForbiddenProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [modalOpen, setModalOpen] = useState(false)

  const currentRoleLabel = ROLE_LABEL[user?.role ?? ''] ?? user?.role ?? 'Desconhecido'

  // Monta descrição do que é necessário
  let requiredDesc = ''
  if (requiredRoles && requiredRoles.length > 0) {
    const labels = requiredRoles.map(r => REQUIRED_ROLE_LABELS[r] ?? ROLE_LABEL[r] ?? r)
    const uniqueLabels = [...new Set(labels)]
    requiredDesc = uniqueLabels.join(' ou ')
  } else if (requiredPerm) {
    requiredDesc = `permissão "${requiredPerm}"`
  } else {
    requiredDesc = 'nível de acesso superior'
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100%', minHeight: 400, padding: '3rem 2rem',
    }}>
      <div style={{ textAlign: 'center', maxWidth: 480 }}>
        {/* Ícone grande */}
        <div style={{
          width: 96, height: 96, borderRadius: '50%',
          background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
          border: '3px solid #fca5a5',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.5rem',
          boxShadow: '0 8px 24px rgba(239,68,68,0.15)',
        }}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>

        {/* Código de erro */}
        <div style={{
          fontSize: 13, fontWeight: 700, color: '#dc2626',
          letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8,
        }}>
          Erro 403 — Acesso Negado
        </div>

        {/* Título */}
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#111827', marginBottom: '0.875rem' }}>
          Você não tem permissão
        </h1>

        {/* Descrição contextual */}
        <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: '1.5rem' }}>
          Esta área exige <strong style={{ color: '#374151' }}>{requiredDesc}</strong>
          {'. '}
          Seu perfil atual é{' '}
          <span style={{
            display: 'inline-block', padding: '1px 8px', borderRadius: 999,
            background: '#eff6ff', color: '#1d4ed8', fontWeight: 700, fontSize: 12,
          }}>
            {currentRoleLabel}
          </span>
          {' '}e não possui as permissões necessárias para acessar este módulo.
        </p>

        {/* Dica de troca de perfil */}
        <div style={{
          background: '#f0fdf4', border: '1px solid #bbf7d0',
          borderRadius: 10, padding: '0.875rem 1.25rem',
          fontSize: 13, color: '#166534', marginBottom: '1.5rem', textAlign: 'left',
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
            <span style={{ fontSize: 16, flexShrink: 0 }}>💡</span>
            <span>
              Para demonstrar, use o <strong>Trocar de Perfil</strong> no canto superior direito
              e selecione um perfil com acesso a esta área.
            </span>
          </div>
        </div>

        {/* Ações */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              padding: '0.625rem 1.25rem', borderRadius: 8,
              border: '1px solid #d1d5db', background: '#fff', color: '#374151',
              fontSize: 13, fontWeight: 500, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
              transition: 'border-color .15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = '#9ca3af')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = '#d1d5db')}
          >
            <Icon name="arrow-left" size={14} /> Voltar
          </button>

          <button
            onClick={() => navigate('/')}
            style={{
              padding: '0.625rem 1.25rem', borderRadius: 8,
              border: 'none', background: 'var(--stg-navy, #1e3a5f)', color: '#fff',
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            <Icon name="home" size={14} /> Ir ao início
          </button>

          <button
            onClick={() => setModalOpen(true)}
            style={{
              padding: '0.625rem 1.25rem', borderRadius: 8,
              border: '1px solid #bfdbfe', background: '#eff6ff', color: '#1d4ed8',
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            <Icon name="message-circle" size={14} /> Falar com administrador
          </button>
        </div>
      </div>

      {modalOpen && <FalarComAdminModal onClose={() => setModalOpen(false)} />}
    </div>
  )
}

/** Renderiza a página 403 dentro do layout (com Sidebar + Topbar) */
export function ForbiddenPage({ requiredRoles, requiredPerm }: ForbiddenProps) {
  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={[{ label: 'Acesso negado' }]} />
        <div className="page" style={{ padding: 0 }}>
          <ForbiddenContent requiredRoles={requiredRoles} requiredPerm={requiredPerm} />
        </div>
      </div>
    </div>
  )
}

/** Renderiza somente o conteúdo 403, sem Sidebar (para embeds inline) */
export function ForbiddenInline({ requiredRoles, requiredPerm }: ForbiddenProps) {
  return <ForbiddenContent requiredRoles={requiredRoles} requiredPerm={requiredPerm} />
}

export default ForbiddenPage
