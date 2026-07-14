import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useSinistros } from '../../hooks/queries/useSinistros'
import { fmtBRL, fmtDate } from '../../utils/format'
import type { Sinistro, StatusSinistro } from '../../types/Sinistro'

// ─── Status display ───────────────────────────────────────────────────────────

const STATUS_SIN: Record<StatusSinistro, { label: string; cls: string }> = {
  aviso:      { label: 'Aviso',        cls: 'badge--amber'  },
  regulacao:  { label: 'Em regulação', cls: 'badge--navy'   },
  aprovado:   { label: 'Aprovado',     cls: 'badge--sage'   },
  pago:       { label: 'Pago',         cls: 'badge--sage'   },
  negado:     { label: 'Negado',       cls: 'badge--coral'  },
  reaberto:   { label: 'Reaberto',     cls: 'badge--amber'  },
}

function diasEmAberto(dataAviso: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(dataAviso).getTime()) / 86_400_000))
}

function slaTone(dias: number) {
  if (dias <= 5)  return { cls: 'badge--sage',  color: '#10b981' }
  if (dias <= 12) return { cls: 'badge--amber', color: '#d97706' }
  return               { cls: 'badge--coral',  color: '#ef4444' }
}

type StatusFiltro = 'todos' | 'aviso' | 'regulacao' | 'aprovado'

// ─── Componente ───────────────────────────────────────────────────────────────

export default function SinistrosFila() {
  const navigate = useNavigate()
  const [statusFiltro, setStatusFiltro] = useState<StatusFiltro>('todos')
  const [search, setSearch] = useState('')

  const statusQuery = statusFiltro !== 'todos' ? statusFiltro as StatusSinistro : undefined
  const { data: sinistros = [], isLoading } = useSinistros({ status: statusQuery })

  // filtra localmente por search e exclui 'pago'/'negado' por padrão (fila de trabalho)
  let lista: Sinistro[] = sinistros.filter(s =>
    statusFiltro !== 'todos' || ['aviso', 'regulacao', 'aprovado', 'reaberto'].includes(s.status)
  )
  if (search) {
    const q = search.toLowerCase()
    lista = lista.filter(s =>
      s.numero.toLowerCase().includes(q) ||
      s.seguradoNome.toLowerCase().includes(q) ||
      s.tipoOcorrencia.toLowerCase().includes(q),
    )
  }
  // Ordenar: mais antigo primeiro
  lista = [...lista].sort((a, b) => a.dataAviso.localeCompare(b.dataAviso))

  const totalReserva = lista.reduce((s, x) => s + (x.valorReserva ?? 0), 0)

  return (
    <div className="page">
      <Topbar
        crumbs={[
          { label: 'Gestão', to: '/gestao/relatorios' },
          { label: 'Fila de Sinistros' },
        ]}
      />

      <div className="content">
        {/* Cabeçalho */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 20 }}>
          <h1 className="page__title" style={{ margin: 0 }}>Fila de Regulação</h1>
          <span className="badge badge--amber">
            <span className="badge__dot" /> {lista.length} em análise
          </span>
        </div>

        {/* KPIs rápidos */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Aviso',        value: sinistros.filter(s => s.status === 'aviso').length,     color: '#d97706' },
            { label: 'Em regulação', value: sinistros.filter(s => s.status === 'regulacao').length, color: '#1d4ed8' },
            { label: 'Aprovados',    value: sinistros.filter(s => s.status === 'aprovado').length,  color: '#10b981' },
            { label: 'Reserva total',value: fmtBRL(totalReserva),                                  color: '#374151' },
          ].map(k => (
            <div key={k.label} className="kpi" style={{ padding: '0.75rem 1rem' }}>
              <div className="kpi__label">{k.label}</div>
              <div className="kpi__value" style={{ fontSize: 20, color: k.color }}>{k.value}</div>
            </div>
          ))}
        </div>

        {/* Filtros */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
          <input
            className="input"
            placeholder="Buscar sinistro, segurado, tipo…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 260 }}
          />
          <div style={{ display: 'flex', gap: 4 }}>
            {(['todos', 'aviso', 'regulacao', 'aprovado'] as StatusFiltro[]).map(f => (
              <button
                key={f}
                className={`btn btn--sm ${statusFiltro === f ? 'btn--primary' : 'btn--ghost'}`}
                onClick={() => setStatusFiltro(f)}
              >
                {{ todos: 'Todos', aviso: 'Aviso', regulacao: 'Regulação', aprovado: 'Aprovados' }[f]}
              </button>
            ))}
          </div>
          <span style={{ marginLeft: 'auto', fontSize: 13, color: '#6b7280' }}>
            {lista.length} resultado{lista.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Tabela */}
        {isLoading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>Carregando…</div>
        ) : lista.length === 0 ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
            <Icon name="check" size={32} />
            <div style={{ marginTop: 8, fontWeight: 600 }}>Nenhum sinistro neste filtro</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Sinistro</th>
                  <th>Apólice</th>
                  <th>Segurado</th>
                  <th>Tipo de ocorrência</th>
                  <th>Aviso</th>
                  <th style={{ textAlign: 'center' }}>SLA (dias)</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Reserva</th>
                  <th style={{ width: 90 }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {lista.map(s => {
                  const dias = diasEmAberto(s.dataAviso)
                  const sla  = slaTone(dias)
                  const st   = STATUS_SIN[s.status]
                  return (
                    <tr
                      key={s.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/sinistros/${s.id}`)}
                    >
                      <td style={{ fontWeight: 600, color: 'var(--stg-navy)' }}>{s.numero}</td>
                      <td>
                        <Link
                          to={`/apolices/${s.apoliceId}/visao-geral`}
                          onClick={e => e.stopPropagation()}
                          style={{ color: 'var(--stg-navy)', fontSize: 12, textDecoration: 'none' }}
                        >
                          {s.apoliceNumero}
                        </Link>
                      </td>
                      <td style={{ fontSize: 13 }}>{s.seguradoNome}</td>
                      <td style={{ fontSize: 12, color: '#6b7280', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {s.tipoOcorrencia}
                      </td>
                      <td style={{ fontSize: 12, color: '#6b7280' }}>{fmtDate(s.dataAviso)}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge ${sla.cls}`} style={{ fontSize: 11 }}>{dias}d</span>
                      </td>
                      <td>
                        <span className={`badge ${st.cls}`} style={{ fontSize: 11 }}>
                          <span className="badge__dot" /> {st.label}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                        {fmtBRL(s.valorReserva ?? 0)}
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <button
                          className="btn btn--primary btn--sm"
                          onClick={() => navigate(`/sinistros/${s.id}`)}
                        >
                          Analisar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
