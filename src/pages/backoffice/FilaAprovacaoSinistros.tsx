import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { sinistrosService } from '../../services/sinistros.service'
import type { Sinistro } from '../../types/Sinistro'

// ─── helpers ─────────────────────────────────────────────────────────────────

function fmt(n: number) {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR')
}

function diasEmRegulacao(dataAviso: string): number {
  const ms = Date.now() - new Date(dataAviso).getTime()
  return Math.floor(ms / (1000 * 60 * 60 * 24))
}

type Urgencia = 'Alta' | 'Média' | 'Baixa'

function urgencia(s: Sinistro): Urgencia {
  const dias = diasEmRegulacao(s.dataAviso)
  if (s.valorReserva >= 300_000 || dias > 30) return 'Alta'
  if (s.valorReserva >= 100_000 || dias > 14) return 'Média'
  return 'Baixa'
}

const URGENCIA_STYLE: Record<Urgencia, string> = {
  Alta:  'background:var(--stg-terra-10,#fef3e2);color:#c2410c;',
  Média: 'background:#fef9c3;color:#a16207;',
  Baixa: 'background:#dcfce7;color:#166534;',
}

// ─── tipos de ação do modal ───────────────────────────────────────────────────

type ModalAction = 'aprovar' | 'negar' | 'pagar'

interface ModalState {
  sinistro: Sinistro
  action: ModalAction
}

// ─── Modal de decisão ─────────────────────────────────────────────────────────

function DecisaoModal({
  state,
  onClose,
  onConfirm,
}: {
  state: ModalState
  onClose: () => void
  onConfirm: (action: ModalAction, valor?: number, obs?: string) => void
}) {
  const { sinistro, action } = state
  const [valorPgto, setValorPgto] = useState<string>(
    String((sinistro.valorReserva - sinistro.franquiaAplicada) / 100 * 100)
  )
  const [obs, setObs] = useState('')

  const titles: Record<ModalAction, string> = {
    aprovar: 'Aprovar Sinistro',
    negar:   'Negar Sinistro',
    pagar:   'Registrar Pagamento',
  }
  const colors: Record<ModalAction, string> = {
    aprovar: 'var(--stg-sage)',
    negar:   'var(--stg-terra)',
    pagar:   'var(--stg-navy)',
  }
  const icons: Record<ModalAction, 'check' | 'x' | 'money'> = {
    aprovar: 'check',
    negar:   'x',
    pagar:   'money',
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
        background: '#fff', borderRadius: 12, width: '100%', maxWidth: 520,
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        overflow: 'hidden',
      }}>
        {/* header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              background: colors[action] + '1a',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: colors[action],
            }}>
              <Icon name={icons[action]} size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 600, color: '#111827' }}>{titles[action]}</div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>Sinistro #{sinistro.numero}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#6b7280', padding: 4 }}
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        {/* body */}
        <div style={{ padding: '1.5rem' }}>
          {/* resumo */}
          <div style={{
            background: '#f9fafb', borderRadius: 8, padding: '1rem',
            marginBottom: '1.25rem',
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem',
          }}>
            <div>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}>SEGURADO</div>
              <div style={{ fontWeight: 500, fontSize: 13, color: '#111827' }}>{sinistro.seguradoNome}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}>TIPO DE OCORRÊNCIA</div>
              <div style={{ fontWeight: 500, fontSize: 13, color: '#111827' }}>{sinistro.tipoOcorrencia}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}>VALOR RESERVA</div>
              <div style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>{fmt(sinistro.valorReserva)}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}>FRANQUIA</div>
              <div style={{ fontWeight: 500, fontSize: 13, color: '#dc2626' }}>{fmt(sinistro.franquiaAplicada)}</div>
            </div>
          </div>

          {/* campo valor (só para aprovar/pagar) */}
          {(action === 'aprovar' || action === 'pagar') && (
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {action === 'pagar' ? 'Valor a pagar (R$)' : 'Indenização aprovada (R$)'}
              </label>
              <input
                type="number"
                value={valorPgto}
                onChange={e => setValorPgto(e.target.value)}
                style={{
                  width: '100%', padding: '0.625rem 0.75rem', borderRadius: 8,
                  border: '1px solid #d1d5db', fontSize: 14, color: '#111827',
                  outline: 'none', boxSizing: 'border-box',
                }}
                min={0}
                max={sinistro.valorReserva}
              />
              <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>
                Valor máx. (reserva − franquia): {fmt(sinistro.valorReserva - sinistro.franquiaAplicada)}
              </div>
            </div>
          )}

          {/* observações */}
          <div style={{ marginBottom: '0.25rem' }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {action === 'negar' ? 'Justificativa da negativa *' : 'Observações'}
            </label>
            <textarea
              rows={3}
              value={obs}
              onChange={e => setObs(e.target.value)}
              placeholder={
                action === 'negar'
                  ? 'Descreva o motivo da negativa do sinistro...'
                  : 'Observações adicionais (opcional)...'
              }
              style={{
                width: '100%', padding: '0.625rem 0.75rem', borderRadius: 8,
                border: '1px solid #d1d5db', fontSize: 13, color: '#111827',
                resize: 'vertical', outline: 'none', boxSizing: 'border-box',
                fontFamily: 'inherit',
              }}
            />
          </div>
        </div>

        {/* footer */}
        <div style={{
          padding: '1rem 1.5rem',
          borderTop: '1px solid #e5e7eb',
          display: 'flex', justifyContent: 'flex-end', gap: '0.75rem',
        }}>
          <button
            onClick={onClose}
            style={{
              padding: '0.5rem 1rem', borderRadius: 8, border: '1px solid #d1d5db',
              background: '#fff', color: '#374151', fontSize: 13, fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              if (action === 'negar' && !obs.trim()) return
              onConfirm(action, Number(valorPgto), obs)
            }}
            style={{
              padding: '0.5rem 1.25rem', borderRadius: 8, border: 'none',
              background: colors[action], color: '#fff', fontSize: 13, fontWeight: 600,
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            <Icon name={icons[action]} size={14} />
            {titles[action]}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Row da tabela ────────────────────────────────────────────────────────────

function SinistroRow({
  sinistro,
  onAction,
}: {
  sinistro: Sinistro
  onAction: (s: Sinistro, a: ModalAction) => void
}) {
  const urg = urgencia(sinistro)
  const dias = diasEmRegulacao(sinistro.dataAviso)

  return (
    <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
      <td style={{ padding: '1rem' }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: '#111827', fontFamily: 'monospace' }}>
          #{sinistro.numero}
        </div>
        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
          Apólice {sinistro.apoliceNumero}
        </div>
      </td>
      <td style={{ padding: '1rem' }}>
        <div style={{ fontWeight: 500, fontSize: 13, color: '#111827' }}>
          {sinistro.seguradoNome}
        </div>
        {sinistro.localOcorrencia && (
          <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
            📍 {sinistro.localOcorrencia}
          </div>
        )}
      </td>
      <td style={{ padding: '1rem', maxWidth: 220 }}>
        <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.4 }}>
          {sinistro.tipoOcorrencia}
        </div>
        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
          Ocorreu em {fmtDate(sinistro.dataOcorrencia)}
        </div>
      </td>
      <td style={{ padding: '1rem', textAlign: 'right' }}>
        <div style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>
          {fmt(sinistro.valorReserva)}
        </div>
        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
          Franquia: {fmt(sinistro.franquiaAplicada)}
        </div>
      </td>
      <td style={{ padding: '1rem' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center',
          padding: '2px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600,
          cssText: URGENCIA_STYLE[urg],
          background: urg === 'Alta' ? '#fef3e2' : urg === 'Média' ? '#fef9c3' : '#dcfce7',
          color: urg === 'Alta' ? '#c2410c' : urg === 'Média' ? '#a16207' : '#166534',
        }}>
          {urg}
        </span>
      </td>
      <td style={{ padding: '1rem' }}>
        <div style={{ fontSize: 13, color: '#374151' }}>{fmtDate(sinistro.dataAviso)}</div>
        <div style={{
          fontSize: 11, marginTop: 2,
          color: dias > 30 ? '#dc2626' : dias > 14 ? '#d97706' : '#6b7280',
          fontWeight: dias > 14 ? 600 : 400,
        }}>
          {dias} dias em regulação
        </div>
      </td>
      <td style={{ padding: '1rem' }}>
        <div style={{ fontSize: 12, color: '#374151' }}>
          {sinistro.reguladorNome ?? '—'}
        </div>
      </td>
      <td style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => onAction(sinistro, 'aprovar')}
            title="Aprovar sinistro"
            style={{
              padding: '0.35rem 0.75rem', borderRadius: 6, border: 'none',
              background: 'var(--stg-sage)', color: '#fff',
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            <Icon name="check" size={12} /> Aprovar
          </button>
          <button
            onClick={() => onAction(sinistro, 'negar')}
            title="Negar sinistro"
            style={{
              padding: '0.35rem 0.75rem', borderRadius: 6,
              border: '1px solid var(--stg-terra)',
              background: 'transparent', color: 'var(--stg-terra)',
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            <Icon name="x" size={12} /> Negar
          </button>
          <button
            onClick={() => onAction(sinistro, 'pagar')}
            title="Registrar pagamento"
            style={{
              padding: '0.35rem 0.5rem', borderRadius: 6,
              border: '1px solid #d1d5db',
              background: '#f9fafb', color: '#374151',
              fontSize: 12, fontWeight: 500, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            <Icon name="money" size={12} /> Pagar
          </button>
        </div>
      </td>
    </tr>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function FilaAprovacaoSinistros() {
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<ModalState | null>(null)
  const [feedbackMap, setFeedbackMap] = useState<Record<string, 'aprovado' | 'negado' | 'pago'>>({})

  const { data: sinistros = [], isLoading, error } = useQuery({
    queryKey: ['sinistros', 'regulacao'],
    queryFn: () => sinistrosService.listSinistros({ status: 'regulacao' }),
  })

  // Filtra localmente os que já receberam ação (mock: desaparecem da fila)
  const pendentes = sinistros.filter(s => !feedbackMap[s.id])

  const filtered = pendentes.filter(s => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      s.numero.toLowerCase().includes(q) ||
      s.seguradoNome.toLowerCase().includes(q) ||
      s.tipoOcorrencia.toLowerCase().includes(q) ||
      (s.reguladorNome ?? '').toLowerCase().includes(q)
    )
  })

  // KPIs
  const totalReserva      = pendentes.reduce((a, s) => a + s.valorReserva, 0)
  const urgenciaAlta      = pendentes.filter(s => urgencia(s) === 'Alta').length
  const diasMaisAntigo    = pendentes.length
    ? Math.max(...pendentes.map(s => diasEmRegulacao(s.dataAviso)))
    : 0

  function handleAction(s: Sinistro, a: ModalAction) {
    setModal({ sinistro: s, action: a })
  }

  function handleConfirm(action: ModalAction, _valor?: number, _obs?: string) {
    if (!modal) return
    const id = modal.sinistro.id
    const statusMap: Record<ModalAction, 'aprovado' | 'negado' | 'pago'> = {
      aprovar: 'aprovado',
      negar:   'negado',
      pagar:   'pago',
    }
    setFeedbackMap(prev => ({ ...prev, [id]: statusMap[action] }))
    setModal(null)
  }

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={[{ label: 'Backoffice' }, { label: 'Fila de Sinistros' }]} />
        <div className="page">

          {/* ── Header ─────────────────────────────────────────────── */}
          <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--stg-navy)', marginBottom: 4 }}>
                Fila de Aprovação — Sinistros
              </h1>
              <p style={{ fontSize: 14, color: '#6b7280' }}>
                Sinistros em regulação aguardando decisão de aprovação, negativa ou pagamento.
              </p>
            </div>
          </div>

          {/* ── KPIs ───────────────────────────────────────────────── */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}>
            {[
              {
                label: 'Em Regulação',
                value: pendentes.length,
                icon: 'claim' as const,
                color: 'var(--stg-navy)',
                bg: 'var(--stg-navy-10,#eef2ff)',
              },
              {
                label: 'Reserva Total',
                value: fmt(totalReserva),
                icon: 'money' as const,
                color: 'var(--stg-sage)',
                bg: '#f0fdf4',
              },
              {
                label: 'Urgência Alta',
                value: urgenciaAlta,
                icon: 'alert' as const,
                color: 'var(--stg-terra)',
                bg: '#fef3e2',
              },
              {
                label: 'Mais Antigo (dias)',
                value: diasMaisAntigo,
                icon: 'clock' as const,
                color: diasMaisAntigo > 30 ? '#dc2626' : '#374151',
                bg: diasMaisAntigo > 30 ? '#fee2e2' : '#f9fafb',
              },
            ].map(kpi => (
              <div key={kpi.label} style={{
                background: '#fff', borderRadius: 12, padding: '1.25rem',
                border: '1px solid #e5e7eb',
                display: 'flex', alignItems: 'center', gap: '1rem',
              }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 10,
                  background: kpi.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: kpi.color, flexShrink: 0,
                }}>
                  <Icon name={kpi.icon} size={20} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}>{kpi.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: kpi.color }}>{kpi.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Tabela ─────────────────────────────────────────────── */}
          <div style={{
            background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
            overflow: 'hidden',
          }}>
            {/* toolbar */}
            <div style={{
              padding: '1rem 1.25rem',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap',
            }}>
              <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}>
                  <Icon name="search" size={14} />
                </span>
                <input
                  type="text"
                  placeholder="Buscar por número, segurado, tipo..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{
                    width: '100%', paddingLeft: 32, paddingRight: 12,
                    paddingTop: 8, paddingBottom: 8,
                    border: '1px solid #e5e7eb', borderRadius: 8,
                    fontSize: 13, color: '#374151', outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', whiteSpace: 'nowrap' }}>
                {filtered.length} sinistro{filtered.length !== 1 ? 's' : ''}
              </div>
            </div>

            {/* loading */}
            {isLoading && (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>
                <Icon name="clock" size={24} />
                <div style={{ marginTop: 8 }}>Carregando sinistros...</div>
              </div>
            )}

            {/* error */}
            {error && (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#dc2626' }}>
                <Icon name="alert" size={24} />
                <div style={{ marginTop: 8 }}>Erro ao carregar sinistros.</div>
              </div>
            )}

            {/* tabela */}
            {!isLoading && !error && (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      {['Sinistro', 'Segurado', 'Ocorrência', 'Reserva', 'Urgência', 'Aviso', 'Regulador', 'Ações'].map(h => (
                        <th key={h} style={{
                          padding: '0.75rem 1rem',
                          textAlign: h === 'Reserva' ? 'right' : 'left',
                          fontSize: 11, fontWeight: 600,
                          color: '#6b7280', textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          borderBottom: '1px solid #e5e7eb',
                        }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>
                          <Icon name="check" size={32} />
                          <div style={{ marginTop: 8, fontWeight: 500 }}>
                            {pendentes.length === 0
                              ? 'Nenhum sinistro em regulação — fila limpa!'
                              : 'Nenhum sinistro encontrado para esta busca.'}
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filtered.map(s => (
                        <SinistroRow key={s.id} sinistro={s} onAction={handleAction} />
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── Processados nesta sessão ───────────────────────────── */}
          {Object.keys(feedbackMap).length > 0 && (
            <div style={{
              marginTop: '1.25rem',
              background: '#f0fdf4', borderRadius: 10,
              border: '1px solid #bbf7d0', padding: '1rem 1.25rem',
            }}>
              <div style={{ fontWeight: 600, color: '#166534', marginBottom: 6, fontSize: 13 }}>
                ✓ Processados nesta sessão ({Object.keys(feedbackMap).length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {Object.entries(feedbackMap).map(([id, status]) => {
                  const s = sinistros.find(x => x.id === id)
                  return (
                    <span key={id} style={{
                      background: '#dcfce7', color: '#166534',
                      padding: '2px 10px', borderRadius: 999, fontSize: 12,
                    }}>
                      #{s?.numero ?? id} → {status}
                    </span>
                  )
                })}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Modal */}
      {modal && (
        <DecisaoModal
          state={modal}
          onClose={() => setModal(null)}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  )
}
