// ─── MinhasDecisoes — Histórico de decisões do backoffice logado (Fase 7) ─────
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Topbar } from '../../components/layout/Topbar'
import { RequireRole } from '../../components/auth/RequireRole'
import { useAuth } from '../../contexts/AuthContext'
import { useDecisoesStore } from '../../stores/decisoes.store'
import type { RegistroDecisao, DecisaoSubscricao } from '../../types/Subscricao'
import { fmtBRL, fmtDate } from '../../utils/format'

function getAuthUserId(): string {
  try {
    const raw = localStorage.getItem('stg-auth')
    if (!raw) return 'usr-004'
    return JSON.parse(raw)?.state?.user?.id ?? 'usr-004'
  } catch { return 'usr-004' }
}

function decisaoLabel(d: DecisaoSubscricao): string {
  switch (d.tipo) {
    case 'aceitar':              return 'Aceitar como cotado'
    case 'aceitar_com_agravo':   return `Aceitar c/ agravo ${d.percentualAgravo}%`
    case 'ajustar_franquia':     return `Ajustar franquia → ${fmtBRL(d.novaFranquia)}`
    case 'solicitar_complemento':return `Solicitar ${d.documentos.length} doc(s)`
    case 'encaminhar_supervisor':return 'Encaminhar ao supervisor'
    case 'recusar':              return 'Recusar'
  }
}

type DecisaoRegulacaoTipo = { tipo: 'aprovar'; valorIndenizacao: number; observacao?: string }
  | { tipo: 'encaminhar'; motivo: string; supervisorId: string }
  | { tipo: 'negar'; motivo: string; motivoInterno?: string }

function decisaoRegLabel(d: DecisaoRegulacaoTipo): string {
  switch (d.tipo) {
    case 'aprovar':    return `Aprovar indenização ${fmtBRL(d.valorIndenizacao)}`
    case 'encaminhar': return 'Encaminhar ao supervisor'
    case 'negar':      return 'Negar sinistro'
  }
}

function decisaoLabelGeneric(r: RegistroDecisao): string {
  if (r.tipo === 'subscricao') {
    return decisaoLabel(r.decisao as DecisaoSubscricao)
  }
  return decisaoRegLabel(r.decisao as DecisaoRegulacaoTipo)
}

const RESULTADO_COLOR: Record<string, { bg: string; text: string }> = {
  aceitar:              { bg: '#f0fdf4', text: '#166534' },
  aceitar_com_agravo:   { bg: '#fffbeb', text: '#92400e' },
  ajustar_franquia:     { bg: '#eff6ff', text: '#1e40af' },
  solicitar_complemento:{ bg: '#f5f3ff', text: '#5b21b6' },
  encaminhar_supervisor:{ bg: '#fff7ed', text: '#9a3412' },
  encaminhar:           { bg: '#fff7ed', text: '#9a3412' },
  recusar:              { bg: '#fef2f2', text: '#991b1b' },
  negar:                { bg: '#fef2f2', text: '#991b1b' },
  aprovar:              { bg: '#f0fdf4', text: '#166534' },
}

type Periodo = '7d' | '30d' | '90d' | 'tudo'
type TipoFiltro = '' | 'subscricao' | 'regulacao'

export default function MinhasDecisoes() {
  const { user } = useAuth()
  const [registros, setRegistros] = useState<RegistroDecisao[]>([])
  const [periodo, setPeriodo] = useState<Periodo>('30d')
  const [tipoFiltro, setTipoFiltro] = useState<TipoFiltro>('')
  const [decTipoFiltro, setDecTipoFiltro] = useState('')

  useEffect(() => {
    const userId = getAuthUserId()
    const todos = useDecisoesStore.getState().listByUser(userId)
    setRegistros(todos)
  }, [])

  // Filtrar por período
  const agora = Date.now()
  const diasMs: Record<Periodo, number> = {
    '7d':  7  * 86400000,
    '30d': 30 * 86400000,
    '90d': 90 * 86400000,
    'tudo': Infinity,
  }

  const filtrados = registros.filter(r => {
    const dt = new Date(r.decididoEm).getTime()
    if (periodo !== 'tudo' && agora - dt > diasMs[periodo]) return false
    if (tipoFiltro && r.tipo !== tipoFiltro) return false
    if (decTipoFiltro && r.decisao.tipo !== decTipoFiltro) return false
    return true
  })

  // Métricas
  const totalDecisoes = filtrados.length
  const aprovacoes    = filtrados.filter(r =>
    r.decisao.tipo === 'aceitar' ||
    r.decisao.tipo === 'aceitar_com_agravo' ||
    r.decisao.tipo === 'aprovar',
  ).length
  const taxaAprovacao = totalDecisoes > 0 ? Math.round((aprovacoes / totalDecisoes) * 100) : 0

  const valoresEnvolvidos = filtrados
    .filter(r => r.valorEnvolvido)
    .reduce((sum, r) => sum + (r.valorEnvolvido ?? 0), 0)

  const scoresMedio = filtrados.filter(r => r.scoreNoMomento !== undefined)
  const mediScore = scoresMedio.length > 0
    ? Math.round(scoresMedio.reduce((s, r) => s + (r.scoreNoMomento ?? 0), 0) / scoresMedio.length)
    : null

  const kpis = [
    { label: 'Total de decisões', value: totalDecisoes, color: '#374151', bg: '#f9fafb' },
    { label: 'Taxa de aprovação', value: `${taxaAprovacao}%`, color: '#166534', bg: '#f0fdf4' },
    { label: 'Valor envolvido', value: fmtBRL(valoresEnvolvidos), color: '#1e40af', bg: '#eff6ff', small: true },
    { label: 'Score médio analisado', value: mediScore !== null ? `${mediScore}/100` : '—', color: '#7c3aed', bg: '#f5f3ff' },
  ]

  function rotaEntidade(r: RegistroDecisao): string {
    if (r.tipo === 'regulacao') return `/sinistros/${r.entidadeId}`
    return `/gestao/subscricao/${r.entidadeId}`
  }

  return (
    <RequireRole roles={['backoffice', 'admin']}>
      <div className="page">
        <Topbar
          crumbs={[
            { label: 'Gestão', to: '/gestao/relatorios' },
            { label: 'Minhas decisões' },
          ]}
        />

        <div className="content">
          {/* Header */}
          <div style={{ marginBottom: 20 }}>
            <h1 className="page__title" style={{ margin: 0 }}>Minhas Decisões</h1>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6b7280' }}>
              Histórico de decisões técnicas registradas por {user?.name ?? 'você'}.
            </p>
          </div>

          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
            {kpis.map(k => (
              <div key={k.label} style={{ background: k.bg, border: `1px solid ${k.color}22`, borderRadius: 10, padding: '16px 20px' }}>
                <div style={{ fontSize: k.small ? 18 : 28, fontWeight: 800, color: k.color, lineHeight: 1 }}>{k.value}</div>
                <div style={{ fontSize: 12, color: k.color, marginTop: 4, fontWeight: 600 }}>{k.label}</div>
              </div>
            ))}
          </div>

          {/* Filtros */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Período */}
            <div style={{ display: 'flex', gap: 4 }}>
              {(['7d', '30d', '90d', 'tudo'] as Periodo[]).map(p => (
                <button
                  key={p}
                  onClick={() => setPeriodo(p)}
                  style={{
                    padding: '5px 12px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 12,
                    background: periodo === p ? 'var(--stg-navy)' : '#fff',
                    color: periodo === p ? '#fff' : '#374151',
                    cursor: 'pointer', fontWeight: periodo === p ? 700 : 500,
                  }}
                >
                  {p === '7d' ? '7 dias' : p === '30d' ? '30 dias' : p === '90d' ? '90 dias' : 'Tudo'}
                </button>
              ))}
            </div>

            <select
              value={tipoFiltro}
              onChange={e => setTipoFiltro(e.target.value as TipoFiltro)}
              style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, background: '#fff' }}
            >
              <option value="">Todos os tipos</option>
              <option value="subscricao">Subscrição</option>
              <option value="regulacao">Regulação</option>
            </select>

            <select
              value={decTipoFiltro}
              onChange={e => setDecTipoFiltro(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, background: '#fff' }}
            >
              <option value="">Todos os resultados</option>
              <option value="aceitar">Aceitar</option>
              <option value="aceitar_com_agravo">Aceitar c/ agravo</option>
              <option value="recusar">Recusar</option>
              <option value="solicitar_complemento">Solicitar complemento</option>
              <option value="encaminhar_supervisor">Encaminhar supervisor</option>
              <option value="aprovar">Aprovar indenização</option>
              <option value="negar">Negar sinistro</option>
            </select>

            {(tipoFiltro || decTipoFiltro) && (
              <button
                onClick={() => { setTipoFiltro(''); setDecTipoFiltro('') }}
                style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', color: '#6b7280', fontSize: 13, cursor: 'pointer' }}
              >
                Limpar
              </button>
            )}

            <span style={{ marginLeft: 'auto', fontSize: 13, color: '#6b7280' }}>
              {filtrados.length} decisão{filtrados.length !== 1 ? 'ões' : ''}
            </span>
          </div>

          {/* Tabela */}
          {filtrados.length === 0 ? (
            <div style={{
              background: '#fff', borderRadius: 10, border: '1px solid #e5e7eb',
              padding: '40px', textAlign: 'center', color: '#9ca3af', fontSize: 13,
            }}>
              {registros.length === 0
                ? 'Nenhuma decisão registrada ainda. As decisões de subscrição e regulação aparecem aqui.'
                : 'Nenhuma decisão corresponde aos filtros selecionados.'}
            </div>
          ) : (
            <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                    {['Data', 'Tipo', 'Entidade', 'Decisão', 'Valor', 'Score', 'Ação'].map(h => (
                      <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#374151' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((r, idx) => {
                    const decTipo = r.decisao.tipo
                    const colors = RESULTADO_COLOR[decTipo] ?? { bg: '#f9fafb', text: '#374151' }

                    return (
                      <tr
                        key={r.id}
                        style={{ borderBottom: idx < filtrados.length - 1 ? '1px solid #f3f4f6' : 'none' }}
                      >
                        <td style={{ padding: '10px 14px', fontSize: 12, color: '#6b7280', whiteSpace: 'nowrap' }}>
                          {fmtDate(r.decididoEm)}
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          <span style={{
                            fontSize: 11, fontWeight: 700,
                            background: r.tipo === 'subscricao' ? '#eff6ff' : '#f0fdf4',
                            color: r.tipo === 'subscricao' ? '#1e40af' : '#166534',
                            padding: '2px 8px', borderRadius: 999,
                          }}>
                            {r.tipo === 'subscricao' ? 'Subscrição' : 'Regulação'}
                          </span>
                        </td>
                        <td style={{ padding: '10px 14px', fontSize: 12, color: '#374151' }}>
                          <div style={{ fontWeight: 600 }}>{r.cotacaoId || r.entidadeId}</div>
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          <span style={{
                            fontSize: 12, fontWeight: 700,
                            background: colors.bg, color: colors.text,
                            padding: '3px 10px', borderRadius: 999,
                          }}>
                            {decisaoLabelGeneric(r)}
                          </span>
                        </td>
                        <td style={{ padding: '10px 14px', fontSize: 12, color: '#374151' }}>
                          {r.valorEnvolvido ? fmtBRL(r.valorEnvolvido) : '—'}
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          {r.scoreNoMomento !== undefined ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <div style={{ width: 40, height: 4, background: '#e5e7eb', borderRadius: 2, overflow: 'hidden' }}>
                                <div style={{
                                  width: `${r.scoreNoMomento}%`, height: '100%', borderRadius: 2,
                                  background: r.scoreNoMomento >= 75 ? '#dc2626' : r.scoreNoMomento >= 50 ? '#d97706' : '#16a34a',
                                }} />
                              </div>
                              <span style={{ fontSize: 12, color: '#374151' }}>{r.scoreNoMomento}</span>
                            </div>
                          ) : <span style={{ fontSize: 12, color: '#9ca3af' }}>—</span>}
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          <Link
                            to={rotaEntidade(r)}
                            style={{ fontSize: 12, color: 'var(--stg-navy)', textDecoration: 'none', fontWeight: 600 }}
                          >
                            Ver contexto →
                          </Link>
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
    </RequireRole>
  )
}
