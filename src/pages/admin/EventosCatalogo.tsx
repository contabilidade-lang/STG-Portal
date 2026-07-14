import React, { useState } from 'react'
import { EVENT_CATALOG, getCatalogByCategoria } from '../../services/events/eventCatalog'
import type { EventDefinition } from '../../services/events/eventCatalog'
import { eventBus } from '../../services/events/eventBus'
import { useToast } from '../../components/ToastProvider'

// ─── Labels e cores ────────────────────────────────────────────────────────────

const CATEGORIA_LABELS: Record<string, { label: string; icon: string; color: string }> = {
  cotacao: { label: 'Cotações', icon: '📋', color: '#3b82f6' },
  apolice: { label: 'Apólices', icon: '📄', color: '#059669' },
  endosso: { label: 'Endossos', icon: '✏️', color: '#8b5cf6' },
  parcela: { label: 'Parcelas', icon: '💰', color: '#f59e0b' },
  sinistro: { label: 'Sinistros', icon: '🚨', color: '#dc2626' },
  sistema: { label: 'Sistema', icon: '⚙️', color: '#64748b' },
}

const TONE_COLORS: Record<string, string> = {
  info: '#3b82f6', success: '#059669', warning: '#f59e0b', danger: '#dc2626',
}

const RESOUCAO_LABELS: Record<string, string> = {
  dono_da_cotacao: 'Corretor dono da cotação',
  corretor_da_apolice: 'Corretor vinculado à apólice',
  todos_backoffice: 'Todos os usuários backoffice',
  segurado_da_apolice: 'Segurado vinculado à apólice',
  admin_estatico: 'Todos os administradores',
  corretor_do_sinistro: 'Corretor vinculado ao sinistro',
}

// ─── Card de Evento ────────────────────────────────────────────────────────────

function EventCard({ def }: { def: EventDefinition }) {
  const toast = useToast()
  const [simulating, setSimulating] = useState(false)

  async function handleSimulate() {
    if (!def.payloadExemplo) {
      toast.warning('Sem payload exemplo', { descricao: `O evento ${def.tipo} não tem payload de exemplo configurado.` })
      return
    }
    setSimulating(true)
    await eventBus.emit(def.tipo, def.payloadExemplo as Record<string, unknown>, { tipo: 'apolice', id: 'sim-001' }, 'admin-simulacao')
    setSimulating(false)
    toast.success('Simulação disparada!', { descricao: `Evento ${def.tipo} emitido com payload de exemplo.` })
  }

  return (
    <div style={{
      background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0',
      padding: 20, transition: 'box-shadow 0.15s',
    }}>
      {/* Header do card */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <code style={{
            fontSize: 13, fontWeight: 700, color: '#1e293b',
            background: '#f1f5f9', padding: '3px 8px', borderRadius: 6,
          }}>
            {def.tipo}
          </code>
          <span style={{
            display: 'inline-block', marginLeft: 8, fontSize: 11, fontWeight: 600,
            padding: '2px 8px', borderRadius: 20,
            background: `${TONE_COLORS[def.toneNotificacao]}20`,
            color: TONE_COLORS[def.toneNotificacao],
          }}>
            {def.toneNotificacao}
          </span>
        </div>
        <button
          onClick={handleSimulate}
          disabled={simulating || !def.payloadExemplo}
          style={{
            padding: '5px 12px', borderRadius: 6, border: '1px solid #1e3a5f',
            background: '#fff', color: '#1e3a5f', fontSize: 12, fontWeight: 600,
            cursor: def.payloadExemplo ? 'pointer' : 'not-allowed', opacity: simulating ? 0.7 : 1,
          }}
        >
          {simulating ? '⏳' : '▶ Simular'}
        </button>
      </div>

      <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 14px', lineHeight: 1.5 }}>{def.descricao}</p>

      {/* Destinatários */}
      <div style={{ marginBottom: 12 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Destinatários</span>
        <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {def.destinatarios.map((d, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                fontSize: 11, background: '#f1f5f9', color: '#374151', padding: '2px 8px',
                borderRadius: 20, fontWeight: 600, whiteSpace: 'nowrap',
              }}>
                {d.role}
              </span>
              <span style={{ fontSize: 12, color: '#64748b', flex: 1 }}>
                {RESOUCAO_LABELS[d.tipoResolucao] ?? d.tipoResolucao}
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                {d.canais.map(c => (
                  <span key={c} style={{
                    fontSize: 11, padding: '2px 8px', borderRadius: 20, fontWeight: 600,
                    background: c === 'in_app' ? '#eff6ff' : '#f0fdf4',
                    color: c === 'in_app' ? '#1d4ed8' : '#166534',
                  }}>
                    {c === 'in_app' ? '🔔 in-app' : '📧 e-mail'}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Template e-mail */}
      {def.templateEmail && (
        <div style={{
          background: '#f8fafc', borderRadius: 8, padding: '8px 12px',
          display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #e2e8f0',
        }}>
          <span style={{ fontSize: 12, color: '#64748b' }}>📧 Template:</span>
          <code style={{ fontSize: 12, fontWeight: 700, color: '#1e3a5f' }}>{def.templateEmail}</code>
        </div>
      )}
    </div>
  )
}

// ─── Página Principal ─────────────────────────────────────────────────────────

export default function EventosCatalogo() {
  const [search, setSearch] = useState('')
  const [activeCategoria, setActiveCategoria] = useState<string>('all')

  const catalogByCategoria = getCatalogByCategoria()
  const categorias = Object.keys(catalogByCategoria)

  const filteredByCategoria = activeCategoria === 'all'
    ? catalogByCategoria
    : { [activeCategoria]: catalogByCategoria[activeCategoria] ?? [] }

  const filteredWithSearch = Object.fromEntries(
    Object.entries(filteredByCategoria).map(([cat, defs]) => [
      cat,
      defs.filter(d =>
        !search ||
        d.tipo.toLowerCase().includes(search.toLowerCase()) ||
        d.descricao.toLowerCase().includes(search.toLowerCase())
      ),
    ]).filter(([, defs]) => defs.length > 0)
  )

  return (
    <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e3a5f', margin: '0 0 8px' }}>
          ⚡ Catálogo de Eventos
        </h1>
        <p style={{ color: '#64748b', fontSize: 14, margin: 0, lineHeight: 1.6 }}>
          Documentação viva do Motor de Eventos. Cada evento mostra seus destinatários, canais e template de e-mail vinculado.
          Use o botão <strong>▶ Simular</strong> para disparar o evento com payload de exemplo.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        {[
          { label: 'Total de eventos', value: EVENT_CATALOG.length, icon: '⚡', color: '#3b82f6' },
          { label: 'Com template e-mail', value: EVENT_CATALOG.filter(d => d.templateEmail).length, icon: '📧', color: '#059669' },
          { label: 'Categorias', value: categorias.length, icon: '📁', color: '#8b5cf6' },
        ].map(s => (
          <div key={s.label} style={{
            background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0',
            padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12, flex: '0 0 auto',
          }}>
            <span style={{ fontSize: 24 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Buscar evento..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            padding: '9px 14px', border: '1px solid #d1d5db', borderRadius: 8,
            fontSize: 14, outline: 'none', minWidth: 260,
          }}
        />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveCategoria('all')}
            style={{
              padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer',
              border: 'none',
              background: activeCategoria === 'all' ? '#1e3a5f' : '#f1f5f9',
              color: activeCategoria === 'all' ? '#fff' : '#64748b',
            }}
          >
            Todos ({EVENT_CATALOG.length})
          </button>
          {categorias.map(cat => {
            const info = CATEGORIA_LABELS[cat]
            const count = catalogByCategoria[cat]?.length ?? 0
            return (
              <button
                key={cat}
                onClick={() => setActiveCategoria(cat)}
                style={{
                  padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  border: 'none',
                  background: activeCategoria === cat ? info.color : '#f1f5f9',
                  color: activeCategoria === cat ? '#fff' : '#64748b',
                }}
              >
                {info.icon} {info.label} ({count})
              </button>
            )
          })}
        </div>
      </div>

      {/* Cards por categoria */}
      {Object.entries(filteredWithSearch).map(([categoria, defs]) => {
        const info = CATEGORIA_LABELS[categoria] ?? { label: categoria, icon: '📌', color: '#64748b' }
        return (
          <div key={categoria} style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span style={{ fontSize: 20 }}>{info.icon}</span>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', margin: 0 }}>{info.label}</h2>
              <span style={{
                fontSize: 12, background: info.color + '20', color: info.color,
                padding: '2px 8px', borderRadius: 20, fontWeight: 600,
              }}>
                {defs.length} evento{defs.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(460px, 1fr))', gap: 14 }}>
              {defs.map(def => <EventCard key={def.tipo} def={def} />)}
            </div>
          </div>
        )
      })}

      {Object.keys(filteredWithSearch).length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: '#64748b', margin: 0 }}>Nenhum evento encontrado</p>
        </div>
      )}
    </div>
  )
}
