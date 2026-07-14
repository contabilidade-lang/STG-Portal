import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { usePreferencesStore } from '../../stores/preferences.store'
import { EVENT_CATALOG, getCatalogByCategoria } from '../../services/events/eventCatalog'
import { useToast } from '../../components/ToastProvider'
import type { EventType } from '../../types/Event'
import type { FrequenciaDigest } from '../../stores/preferences.store'

// ─── Labels ───────────────────────────────────────────────────────────────────

const CATEGORIA_LABELS: Record<string, string> = {
  cotacao: '📋 Cotações',
  apolice: '📄 Apólices',
  endosso: '✏️ Endossos',
  parcela: '💰 Parcelas',
  sinistro: '🚨 Sinistros',
  sistema: '⚙️ Sistema',
}

// ─── Toggle Switch ─────────────────────────────────────────────────────────────

function Toggle({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => !disabled && onChange(!checked)}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        width: 44,
        height: 24,
        borderRadius: 12,
        backgroundColor: checked ? '#1e3a5f' : '#d1d5db',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background-color 0.2s',
        opacity: disabled ? 0.5 : 1,
        padding: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: checked ? 22 : 2,
          width: 20,
          height: 20,
          borderRadius: '50%',
          backgroundColor: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
          transition: 'left 0.2s',
        }}
      />
    </button>
  )
}

// ─── Componente Principal ──────────────────────────────────────────────────────

export default function PreferenciasNotificacao() {
  const { user } = useAuth()
  const toast = useToast()
  const { getPrefs, setPref, setDigest, resetToDefaults } = usePreferencesStore()

  const [localPrefs, setLocalPrefs] = useState(() => user ? getPrefs(user.id) : null)

  if (!user || !localPrefs) return null

  const catalogByCategoria = getCatalogByCategoria()

  function handleToggle(eventType: EventType, canal: 'in_app' | 'email', value: boolean) {
    setLocalPrefs(prev => {
      if (!prev) return prev
      return {
        ...prev,
        [canal === 'in_app' ? 'inApp' : 'email']: {
          ...prev[canal === 'in_app' ? 'inApp' : 'email'],
          [eventType]: value,
        },
      }
    })
  }

  function handleSave() {
    if (!user) return
    // Aplica todas as mudanças locais ao store
    EVENT_CATALOG.forEach(def => {
      const inAppVal = localPrefs.inApp[def.tipo] ?? true
      const emailVal = localPrefs.email[def.tipo] ?? true
      setPref(user.id, def.tipo, 'in_app', inAppVal)
      setPref(user.id, def.tipo, 'email', emailVal)
    })
    setDigest(user.id, localPrefs.digest)
    toast.success('Preferências salvas', { descricao: 'Suas configurações de notificação foram atualizadas.' })
  }

  function handleReset() {
    if (!user) return
    resetToDefaults(user.id)
    setLocalPrefs(getPrefs(user.id))
    toast.info('Preferências restauradas', { descricao: 'Configurações padrão aplicadas.' })
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e3a5f', margin: '0 0 8px' }}>
          Preferências de notificação
        </h1>
        <p style={{ color: '#64748b', fontSize: 14, margin: 0 }}>
          Escolha como deseja ser avisado sobre cada tipo de evento do sistema.
        </p>
      </div>

      {/* Tabela por categoria */}
      {Object.entries(catalogByCategoria).map(([categoria, defs]) => (
        <div key={categoria} style={{ marginBottom: 32 }}>
          <h3 style={{
            fontSize: 15, fontWeight: 600, color: '#374151', margin: '0 0 12px',
            borderBottom: '2px solid #e2e8f0', paddingBottom: 8,
          }}>
            {CATEGORIA_LABELS[categoria] ?? categoria}
          </h3>

          <div style={{
            background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden',
          }}>
            {/* Cabeçalho */}
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 140px 140px',
              padding: '10px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0',
            }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Tipo de evento
              </span>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Notif. in-app
              </span>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                E-mail
              </span>
            </div>

            {/* Linhas */}
            {defs.map((def, i) => {
              const inAppEnabled = localPrefs.inApp[def.tipo] ?? true
              const emailEnabled = localPrefs.email[def.tipo] ?? true
              const hasInApp = def.destinatarios.some(d => d.canais.includes('in_app'))
              const hasEmail = def.destinatarios.some(d => d.canais.includes('email'))

              return (
                <div
                  key={def.tipo}
                  style={{
                    display: 'grid', gridTemplateColumns: '1fr 140px 140px',
                    padding: '14px 20px', alignItems: 'center',
                    borderBottom: i < defs.length - 1 ? '1px solid #f1f5f9' : 'none',
                    background: i % 2 === 0 ? '#fff' : '#fafafa',
                  }}
                >
                  <div>
                    <span style={{ fontSize: 14, color: '#1e293b', fontWeight: 500 }}>
                      <code style={{ fontSize: 12, color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: 4, marginRight: 8 }}>
                        {def.tipo}
                      </code>
                    </span>
                    <p style={{ margin: '2px 0 0', fontSize: 13, color: '#64748b' }}>{def.descricao}</p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    {hasInApp ? (
                      <Toggle
                        checked={inAppEnabled}
                        onChange={v => handleToggle(def.tipo, 'in_app', v)}
                      />
                    ) : (
                      <span style={{ fontSize: 12, color: '#d1d5db' }}>—</span>
                    )}
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    {hasEmail ? (
                      <Toggle
                        checked={emailEnabled}
                        onChange={v => handleToggle(def.tipo, 'email', v)}
                      />
                    ) : (
                      <span style={{ fontSize: 12, color: '#d1d5db' }}>—</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {/* Bloco de frequência do digest */}
      <div style={{
        background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 24, marginBottom: 32,
      }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: '#374151', margin: '0 0 16px' }}>
          📬 Frequência do resumo por e-mail
        </h3>

        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {(['imediato', 'diario', 'semanal'] as FrequenciaDigest[]).map(freq => (
            <label
              key={freq}
              style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14, color: '#374151' }}
            >
              <input
                type="radio"
                name="digest"
                value={freq}
                checked={localPrefs.digest === freq}
                onChange={() => setLocalPrefs(prev => prev ? { ...prev, digest: freq } : prev)}
                style={{ accentColor: '#1e3a5f' }}
              />
              {freq === 'imediato' && 'Imediato (assim que ocorre)'}
              {freq === 'diario' && 'Diário (às 8h)'}
              {freq === 'semanal' && 'Semanal (segundas-feiras)'}
            </label>
          ))}
        </div>

        <p style={{
          margin: '16px 0 0', fontSize: 12, color: '#94a3b8',
          padding: '8px 12px', background: '#f8fafc', borderRadius: 6, display: 'inline-block',
        }}>
          ℹ️ <em>Modo demonstrativo: a frequência de envio real não é executada neste ambiente.</em>
        </p>
      </div>

      {/* Botões */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
        <button
          onClick={handleReset}
          style={{
            padding: '10px 20px', borderRadius: 8, border: '1px solid #d1d5db',
            background: '#fff', color: '#374151', fontSize: 14, fontWeight: 500, cursor: 'pointer',
          }}
        >
          Restaurar padrões
        </button>
        <button
          onClick={handleSave}
          style={{
            padding: '10px 24px', borderRadius: 8, border: 'none',
            background: '#1e3a5f', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer',
          }}
        >
          Salvar preferências
        </button>
      </div>
    </div>
  )
}
