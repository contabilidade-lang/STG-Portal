import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PieChart, Pie, Cell, Legend, ResponsiveContainer } from 'recharts'
import { PeriodoFiltroComp, usePeriodoFiltro } from '../../components/relatorios/PeriodoFiltro'
import { KpiRow } from '../../components/relatorios/KpiRow'
import { ChartCard } from '../../components/relatorios/ChartCard'
import { ExportButton, CopyLinkButton } from '../../components/relatorios/ExportButton'
import { topCorretores } from '../../services/relatorios.service'
import type { KpiRelatorio, TopCorretor } from '../../types/Relatorio'

const CORES = ['#1E3A5F','#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6','#06B6D4','#EC4899','#F97316','#6366F1']
const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

type SortKey = keyof TopCorretor

const MEDALS = ['🥇', '🥈', '🥉']

export default function RankingCorretores() {
  const navigate = useNavigate()
  const [periodo, setPeriodo] = usePeriodoFiltro()
  const [sortKey, setSortKey] = useState<SortKey>('premio')
  const [sortDesc, setSortDesc] = useState(true)

  const { data: corretores = [], isLoading } = useQuery({
    queryKey: ['top-corretores', periodo],
    queryFn: () => topCorretores(periodo, 10),
    staleTime: 5 * 60_000,
  })

  const sorted = [...corretores].sort((a, b) => {
    const av = a[sortKey] as number
    const bv = b[sortKey] as number
    return sortDesc ? bv - av : av - bv
  })

  const totalPremio = sorted.reduce((s, c) => s + c.premio, 0)

  const kpis: KpiRelatorio[] = [
    { label: 'Total de Corretores', valor: sorted.length, format: 'number', hint: 'ativos no período' },
    { label: 'Prêmio Total',        valor: totalPremio, format: 'brl', delta: 8 },
    { label: 'Melhor Taxa Conversão', valor: `${sorted.reduce((m, c) => Math.max(m, c.taxaConversao), 0)}%`, hint: `${sorted[0]?.nome ?? '—'}` },
    { label: 'Menor Sinistralidade', valor: `${sorted.reduce((m, c) => Math.min(m, c.sinistralidade), 100)}%`, hint: 'no ranking' },
  ]

  const pieData = sorted.slice(0, 6).map(c => ({ name: c.nome.split(' ')[0], value: c.premio }))

  const tableRows = sorted.map((c, i) => ({
    Pos: `#${i + 1}`,
    Corretor: c.nome,
    Corretora: c.corretoraNome,
    Apólices: c.apolices,
    'Prêmio': fmtBRL(c.premio),
    'Sinistralidade': `${c.sinistralidade}%`,
    'Comissão Paga': fmtBRL(c.comissaoPaga),
    'Taxa Conversão': `${c.taxaConversao}%`,
  }))

  function handleSort(key: SortKey) {
    if (key === sortKey) setSortDesc(d => !d)
    else { setSortKey(key); setSortDesc(true) }
  }

  const colDef: Array<{ key: SortKey; label: string }> = [
    { key: 'nome', label: 'Corretor' },
    { key: 'corretoraNome', label: 'Corretora' },
    { key: 'apolices', label: 'Apólices' },
    { key: 'premio', label: 'Prêmio' },
    { key: 'sinistralidade', label: 'Sinistralidade' },
    { key: 'comissaoPaga', label: 'Comissão Paga' },
    { key: 'taxaConversao', label: 'Taxa Conv.' },
  ]

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Ranking de Corretores</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>👥 Ranking de Corretores</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Produção, sinistralidade e taxa de conversão</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <CopyLinkButton />
          <ExportButton relatorioId="ranking-corretores" relatorioNome="Ranking de Corretores" filtros={{ periodo }} getData={() => tableRows} />
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <PeriodoFiltroComp value={periodo} onChange={setPeriodo} />
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}>Carregando…</div>
      ) : (
        <>
          <KpiRow kpis={kpis} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <ChartCard title="Distribuição de Prêmio" subtitle="Top 6 corretores" height={240}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}
                    label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {pieData.map((_, i) => <Cell key={i} fill={CORES[i % CORES.length]} />)}
                  </Pie>
                  <Legend iconType="circle" iconSize={10} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Pódio top 3 */}
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, padding: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>Pódio do Período</div>
              {sorted.slice(0, 3).map((c, i) => (
                <div key={c.corretorId} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0',
                  borderBottom: i < 2 ? '1px solid var(--border-default)' : 'none',
                }}>
                  <span style={{ fontSize: 28 }}>{MEDALS[i]}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{c.nome}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{c.corretoraNome}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--stg-navy)' }}>{fmtBRL(c.premio)}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{c.apolices} apólices</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tabela ranking */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-page)' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-default)' }}>
                    #
                  </th>
                  {colDef.map(col => (
                    <th
                      key={col.key}
                      onClick={() => handleSort(col.key)}
                      style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-default)', cursor: 'pointer', userSelect: 'none' }}
                    >
                      {col.label} {sortKey === col.key ? (sortDesc ? '↓' : '↑') : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((c, i) => (
                  <tr key={c.corretorId} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-page)' }}>
                    <td style={{ padding: '12px 16px', fontSize: 16 }}>
                      {i < 3 ? MEDALS[i] : <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>#{i + 1}</span>}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 500 }}>{c.nome}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{c.corretoraNome}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{c.apolices}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#10B981' }}>{fmtBRL(c.premio)}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: c.sinistralidade > 60 ? '#FEE2E2' : c.sinistralidade > 40 ? '#FEF3C7' : '#D1FAE5', color: c.sinistralidade > 60 ? '#EF4444' : c.sinistralidade > 40 ? '#D97706' : '#10B981', fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: 10 }}>
                        {c.sinistralidade}%
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{fmtBRL(c.comissaoPaga)}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{c.taxaConversao}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
