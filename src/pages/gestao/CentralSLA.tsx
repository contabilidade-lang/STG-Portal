// ─── CentralSLA — Central de SLA com auto-refresh (Fase 7) ────────────────────
import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Topbar } from '../../components/layout/Topbar'
import { useAuth } from '../../contexts/AuthContext'
import { listSlaItems, countEstourados } from '../../services/sla.service'
import type { SlaItem } from '../../types/Sla'

const TIPO_LABELS: Record<SlaItem['tipo'], string> = {
  cotacao_subscricao:  'Subscrição',
  sinistro_regulacao:  'Regulação',
  documento_solicitado:'Documentos',
  endosso_aprovacao:   'Endosso',
  conversa_resposta:   'Conversa',
}

const RESPONSAVEL_LABELS: Record<SlaItem['responsavelAtual'], string> = {
  corretor:   '👤 Corretor',
  backoffice: '🏢 Backoffice',
  segurado:   '🛡️ Segurado',
}

const STATUS_STYLE: Record<SlaItem['status'], { bg: string; text: string; label: string }> = {
  ok:          { bg: '#f0fdf4', text: '#166534', label: '🟢 Ok' },
  aproximando: { bg: '#fffbeb', text: '#92400e', label: '🟡 Aproximando' },
  estourado:   { bg: '#fef2f2', text: '#991b1b', label: '🔴 Estourado' },
}

function fmtHoras(h: number): string {
  if (h < 24) return `${Math.round(h)}h`
  const d = Math.floor(h / 24)
  const hr = Math.round(h % 24)
  return hr > 0 ? `${d}d ${hr}h` : `${d}d`
}

export default function CentralSLA() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [items, setItems] = useState<SlaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [lastRefresh, setLastRefresh] = useState(new Date())
  const [countdown, setCountdown] = useState(60)

  // Filtros
  const [filtroTipo, setFiltroTipo]           = useState<SlaItem['tipo'] | ''>('')
  const [filtroResponsavel, setFiltroResponsavel] = useState<SlaItem['responsavelAtual'] | ''>('')
  const [filtroStatus, setFiltroStatus]       = useState<SlaItem['status'] | ''>('')

  const isBackoffice = user?.role === 'backoffice' || user?.role === 'admin'

  const carregar = useCallback(async () => {
    setLoading(true)
    try {
      const filtros: Record<string, unknown> = {}
      if (!isBackoffice && user?.id) filtros.responsavelUserId = user.id
      const data = await listSlaItems(filtros as Parameters<typeof listSlaItems>[0])
      setItems(data)
      setLastRefresh(new Date())
      setCountdown(60)
    } catch (e) {
      console.error('Erro ao carregar SLA', e)
    } finally {
      setLoading(false)
    }
  }, [isBackoffice, user?.id])

  useEffect(() => { carregar() }, [carregar])

  // Auto-refresh a cada 60s
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          carregar()
          return 60
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [carregar])

  // Filtrar itens
  const itensFiltrados = items.filter(item => {
    if (filtroTipo && item.tipo !== filtroTipo) return false
    if (filtroResponsavel && item.responsavelAtual !== filtroResponsavel) return false
    if (filtroStatus && item.status !== filtroStatus) return false
    return true
  })

  const estourados  = items.filter(i => i.status === 'estourado').length
  const aproximando = items.filter(i => i.status === 'aproximando').length
  const ok          = items.filter(i => i.status === 'ok').length

  const kpis = [
    { label: 'Estourados',  value: estourados,  color: '#dc2626', bg: '#fef2f2' },
    { label: 'Aproximando', value: aproximando, color: '#d97706', bg: '#fffbeb' },
    { label: 'Ok',          value: ok,          color: '#16a34a', bg: '#f0fdf4' },
    { label: 'Total',       value: items.length, color: '#374151', bg: '#f9fafb' },
  ]

  return (
    <div className="page">
      <Topbar
        crumbs={[
          { label: 'Gestão', to: '/gestao/relatorios' },
          { label: 'Central de SLA' },
        ]}
      />

      <div className="content">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h1 className="page__title" style={{ margin: 0 }}>Central de SLA</h1>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6b7280' }}>
              ⏱️ Agrega automaticamente pendências que precisam de ação. Prazos calculados a partir da última movimentação relevante.
            </p>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <button
              onClick={carregar}
              style={{
                padding: '7px 14px', borderRadius: 6, border: '1px solid #d1d5db',
                background: '#fff', color: '#374151', fontSize: 12, cursor: 'pointer', fontWeight: 600,
              }}
            >
              🔄 Atualizar
            </button>
            <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
              Próxima atualização em {countdown}s · {lastRefresh.toLocaleTimeString('pt-BR')}
            </div>
          </div>
        </div>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
          {kpis.map(k => (
            <div key={k.label} style={{
              background: k.bg,
              border: `1px solid ${k.color}22`,
              borderRadius: 10,
              padding: '16px 20px',
            }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: k.color, lineHeight: 1 }}>{k.value}</div>
              <div style={{ fontSize: 12, color: k.color, marginTop: 4, fontWeight: 600 }}>{k.label}</div>
            </div>
          ))}
        </div>

        {/* Filtros */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          <select
            value={filtroTipo}
            onChange={e => setFiltroTipo(e.target.value as SlaItem['tipo'] | '')}
            style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, background: '#fff' }}
          >
            <option value="">Todos os tipos</option>
            {(Object.keys(TIPO_LABELS) as SlaItem['tipo'][]).map(k => (
              <option key={k} value={k}>{TIPO_LABELS[k]}</option>
            ))}
          </select>

          <select
            value={filtroResponsavel}
            onChange={e => setFiltroResponsavel(e.target.value as SlaItem['responsavelAtual'] | '')}
            style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, background: '#fff' }}
          >
            <option value="">Todos os responsáveis</option>
            <option value="corretor">Corretor</option>
            <option value="backoffice">Backoffice</option>
            <option value="segurado">Segurado</option>
          </select>

          <select
            value={filtroStatus}
            onChange={e => setFiltroStatus(e.target.value as SlaItem['status'] | '')}
            style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, background: '#fff' }}
          >
            <option value="">Todos os status</option>
            <option value="estourado">🔴 Estourado</option>
            <option value="aproximando">🟡 Aproximando</option>
            <option value="ok">🟢 Ok</option>
          </select>

          {(filtroTipo || filtroResponsavel || filtroStatus) && (
            <button
              onClick={() => { setFiltroTipo(''); setFiltroResponsavel(''); setFiltroStatus('') }}
              style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', color: '#6b7280', fontSize: 13, cursor: 'pointer' }}
            >
              Limpar filtros
            </button>
          )}

          <span style={{ marginLeft: 'auto', padding: '6px 0', fontSize: 13, color: '#6b7280', alignSelf: 'center' }}>
            {itensFiltrados.length} item{itensFiltrados.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Tabela */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af', fontSize: 13 }}>
            Carregando dados de SLA…
          </div>
        ) : itensFiltrados.length === 0 ? (
          <div style={{
            background: '#fff', borderRadius: 10, border: '1px solid #e5e7eb',
            padding: '40px', textAlign: 'center', color: '#9ca3af', fontSize: 13,
          }}>
            {items.length === 0
              ? '✅ Nenhuma pendência de SLA encontrada! Todos os itens estão em dia.'
              : 'Nenhum item corresponde aos filtros selecionados.'}
          </div>
        ) : (
          <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                  {['Tipo', 'Título', 'Responsável', 'Parado desde', 'SLA', 'Status', 'Ação'].map(h => (
                    <th key={h} style={{
                      padding: '10px 14px', textAlign: 'left',
                      fontSize: 12, fontWeight: 700, color: '#374151',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {itensFiltrados.map((item, idx) => {
                  const ss = STATUS_STYLE[item.status]
                  const pct = Math.min((item.horasCorridas / item.slaEmHoras) * 100, 100)
                  const barColor = item.status === 'estourado' ? '#dc2626' : item.status === 'aproximando' ? '#d97706' : '#16a34a'
                  const paradoDate = new Date(item.paradoDesde)
                  const paradoStr = paradoDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

                  return (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: idx < itensFiltrados.length - 1 ? '1px solid #f3f4f6' : 'none',
                        background: item.status === 'estourado' ? '#fff5f5' : '#fff',
                        transition: 'background 0.1s',
                      }}
                    >
                      <td style={{ padding: '10px 14px' }}>
                        <span style={{
                          fontSize: 11, fontWeight: 700,
                          background: '#f3f4f6', color: '#374151',
                          padding: '2px 8px', borderRadius: 999,
                        }}>
                          {TIPO_LABELS[item.tipo]}
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{item.titulo}</div>
                        <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 1 }}>{item.descricao}</div>
                      </td>
                      <td style={{ padding: '10px 14px', fontSize: 12, color: '#6b7280' }}>
                        {RESPONSAVEL_LABELS[item.responsavelAtual]}
                      </td>
                      <td style={{ padding: '10px 14px', fontSize: 12, color: '#6b7280', whiteSpace: 'nowrap' }}>
                        {paradoStr}
                      </td>
                      <td style={{ padding: '10px 14px', minWidth: 120 }}>
                        <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>
                          {fmtHoras(item.horasCorridas)} / {fmtHoras(item.slaEmHoras)}
                        </div>
                        <div style={{ width: '100%', height: 4, background: '#e5e7eb', borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: barColor, borderRadius: 2 }} />
                        </div>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <span style={{
                          fontSize: 11, fontWeight: 700,
                          background: ss.bg, color: ss.text,
                          padding: '3px 10px', borderRadius: 999,
                          border: `1px solid ${ss.text}33`,
                        }}>
                          {ss.label}
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <button
                          onClick={() => navigate(item.rotaDestino)}
                          style={{
                            padding: '5px 12px', borderRadius: 6,
                            border: '1px solid var(--stg-navy)',
                            background: '#fff', color: 'var(--stg-navy)',
                            fontSize: 12, cursor: 'pointer', fontWeight: 600, whiteSpace: 'nowrap',
                          }}
                        >
                          Ir para →
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Info filtro por role */}
        {!isBackoffice && (
          <div style={{ marginTop: 16, padding: '10px 14px', background: '#f0f9ff', borderRadius: 8, fontSize: 12, color: '#0369a1', border: '1px solid #bae6fd' }}>
            ℹ️ Você está vendo apenas os itens de SLA sob sua responsabilidade. Backoffice e administradores veem todos.
          </div>
        )}
      </div>
    </div>
  )
}
