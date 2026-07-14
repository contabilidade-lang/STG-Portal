import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useCotacoes } from '../../hooks/queries/useCotacoes'
import { fmtBRL, fmtDate } from '../../utils/format'
import type { Cotacao } from '../../types/Cotacao'

// ─── SLA helpers ──────────────────────────────────────────────────────────────

function diasNaFila(criadoEm: string): number {
  const d = Math.floor((Date.now() - new Date(criadoEm).getTime()) / 86_400_000)
  return Math.max(0, d)
}

function slaTone(dias: number): { cls: string; color: string } {
  if (dias <= 2) return { cls: 'badge--sage',   color: '#10b981' }
  if (dias <= 5) return { cls: 'badge--amber',  color: '#d97706' }
  return               { cls: 'badge--coral',   color: '#ef4444' }
}

type PrazoFiltro = 'todas' | 'gt3' | 'gt7' | 'urgentes'

// ─── Componente ───────────────────────────────────────────────────────────────

export default function SubscricaoFila() {
  const navigate = useNavigate()
  const { data: cotacoes = [], isLoading } = useCotacoes({ status: 'em_subscricao' })

  const [prazo, setPrazo]       = useState<PrazoFiltro>('todas')
  const [search, setSearch]     = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())

  // Filtrar
  let lista: Cotacao[] = cotacoes
  if (prazo === 'gt3')      lista = lista.filter(c => diasNaFila(c.criadoEm) > 3)
  if (prazo === 'gt7')      lista = lista.filter(c => diasNaFila(c.criadoEm) > 7)
  if (prazo === 'urgentes') lista = lista.filter(c => diasNaFila(c.criadoEm) > 5)
  if (search) {
    const q = search.toLowerCase()
    lista = lista.filter(c =>
      c.numero.toLowerCase().includes(q) ||
      c.seguradoNome.toLowerCase().includes(q) ||
      c.produtoNome.toLowerCase().includes(q),
    )
  }
  // Ordenar: mais parado primeiro
  lista = [...lista].sort((a, b) => diasNaFila(b.criadoEm) - diasNaFila(a.criadoEm))

  function toggleSelect(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function selectAll() {
    setSelected(prev => prev.size === lista.length ? new Set() : new Set(lista.map(c => c.id)))
  }

  return (
    <div className="page">
      <Topbar
        crumbs={[
          { label: 'Gestão', to: '/gestao/relatorios' },
          { label: 'Fila de Subscrição' },
        ]}
        actions={
          selected.size > 0 ? (
            <button
              className="btn btn--ghost btn--sm"
              onClick={() => { alert('Encaminhado ao supervisor (mock)'); setSelected(new Set()) }}
            >
              <Icon name="users" size={14} />
              Encaminhar ao Supervisor ({selected.size})
            </button>
          ) : undefined
        }
      />

      <div className="content">
        {/* Cabeçalho */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 20 }}>
          <h1 className="page__title" style={{ margin: 0 }}>Fila de Subscrição</h1>
          <span className="badge badge--amber">
            <span className="badge__dot" /> {cotacoes.length} pendentes
          </span>
        </div>

        {/* Filtros */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 18 }}>
          <input
            className="input"
            placeholder="Buscar por cotação, segurado, produto…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 280 }}
          />

          <div style={{ display: 'flex', gap: 4 }}>
            {(['todas', 'gt3', 'gt7', 'urgentes'] as PrazoFiltro[]).map(f => (
              <button
                key={f}
                className={`btn btn--sm ${prazo === f ? 'btn--primary' : 'btn--ghost'}`}
                onClick={() => setPrazo(f)}
              >
                {{ todas: 'Todas', gt3: '> 3 dias', gt7: '> 7 dias', urgentes: 'Urgentes' }[f]}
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
            <div style={{ marginTop: 8, fontWeight: 600 }}>Fila limpa</div>
            <div style={{ marginTop: 4, fontSize: 13 }}>Nenhuma cotação pendente de análise.</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 36 }}>
                    <input
                      type="checkbox"
                      checked={selected.size === lista.length && lista.length > 0}
                      onChange={selectAll}
                    />
                  </th>
                  <th>Cotação</th>
                  <th>Corretor</th>
                  <th>Segurado</th>
                  <th>Produto</th>
                  <th style={{ textAlign: 'right' }}>Prêmio</th>
                  <th>Criada em</th>
                  <th style={{ textAlign: 'center' }}>SLA</th>
                  <th style={{ width: 90 }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {lista.map(c => {
                  const dias = diasNaFila(c.criadoEm)
                  const sla  = slaTone(dias)
                  return (
                    <tr key={c.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/gestao/subscricao/${c.id}`)}
                    >
                      <td onClick={e => { e.stopPropagation(); toggleSelect(c.id) }}>
                        <input
                          type="checkbox"
                          checked={selected.has(c.id)}
                          onChange={() => toggleSelect(c.id)}
                          onClick={e => e.stopPropagation()}
                        />
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--stg-navy)' }}>{c.numero}</td>
                      <td style={{ fontSize: 13 }}>{c.corretorId}</td>
                      <td>
                        <div style={{ fontWeight: 500, fontSize: 13 }}>{c.seguradoNome}</div>
                      </td>
                      <td style={{ fontSize: 12, color: '#6b7280' }}>{c.produtoNome}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                        {c.premioEstimado ? fmtBRL(c.premioEstimado) : '—'}
                      </td>
                      <td style={{ fontSize: 12, color: '#6b7280' }}>{fmtDate(c.criadoEm)}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge ${sla.cls}`} style={{ fontSize: 11 }}>
                          {dias}d
                        </span>
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <button
                          className="btn btn--primary btn--sm"
                          onClick={() => navigate(`/gestao/subscricao/${c.id}`)}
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
