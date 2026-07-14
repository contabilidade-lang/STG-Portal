import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  PieChart, Pie, Cell, Legend, ResponsiveContainer,
  ScatterChart, Scatter, XAxis, YAxis, Tooltip, CartesianGrid, ZAxis,
} from 'recharts'
import { PeriodoFiltroComp, usePeriodoFiltro } from '../../components/relatorios/PeriodoFiltro'
import { KpiRow } from '../../components/relatorios/KpiRow'
import { ChartCard } from '../../components/relatorios/ChartCard'
import { ExportButton, CopyLinkButton } from '../../components/relatorios/ExportButton'
import { rankingProdutos } from '../../services/relatorios.service'
import type { KpiRelatorio } from '../../types/Relatorio'

const CORES = ['#1E3A5F','#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6']
const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export default function RankingProdutos() {
  const navigate = useNavigate()
  const [periodo, setPeriodo] = usePeriodoFiltro()

  const { data: produtos = [], isLoading } = useQuery({
    queryKey: ['ranking-produtos', periodo],
    queryFn: () => rankingProdutos(periodo),
    staleTime: 5 * 60_000,
  })

  const totalPremio = produtos.reduce((s, p) => s + p.premioTotal, 0)
  const melhorSin   = [...produtos].sort((a, b) => a.sinistralidade - b.sinistralidade)[0]
  const maisVendido = [...produtos].sort((a, b) => b.apolices - a.apolices)[0]
  const ticketMedio = produtos.length > 0
    ? Math.round(totalPremio / produtos.reduce((s, p) => s + p.apolices, 0))
    : 0

  const kpis: KpiRelatorio[] = [
    { label: 'Produtos Ativos', valor: produtos.length, format: 'number', hint: 'com emissões' },
    { label: 'Mais Vendido', valor: maisVendido?.nome.split(' ')[0] ?? '—', hint: `${maisVendido?.apolices ?? 0} apólices` },
    { label: 'Melhor Sinistralidade', valor: melhorSin?.nome.split(' ')[0] ?? '—', hint: `${melhorSin?.sinistralidade ?? 0}%` },
    { label: 'Ticket Médio', valor: ticketMedio, format: 'brl', hint: 'por produto/apólice' },
  ]

  // Scatter: sinistralidade vs prêmio por produto
  const scatterData = produtos.map(p => ({
    x: p.sinistralidade,
    y: p.premioTotal,
    z: p.apolices,
    name: p.nome.split(' ')[0],
  }))

  const tableRows = produtos.map(p => ({
    Produto: p.nome,
    Apólices: p.apolices,
    'Prêmio Total': fmtBRL(p.premioTotal),
    'Share': `${p.share}%`,
    'Sinistralidade': `${p.sinistralidade}%`,
  }))

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Ranking de Produtos</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>📦 Ranking de Produtos</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Share, sinistralidade e ticket médio por produto</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <CopyLinkButton />
          <ExportButton relatorioId="ranking-produtos" relatorioNome="Ranking de Produtos" filtros={{ periodo }} getData={() => tableRows} />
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <ChartCard title="Share por Produto" subtitle="Distribuição de prêmio" height={260}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={produtos} dataKey="premioTotal" nameKey="nome" cx="50%" cy="50%" outerRadius={95}
                    label={({ name, percent }: { name: string; percent: number }) =>
                      `${(name as string).split(' ')[0]} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                  >
                    {produtos.map((_, i) => <Cell key={i} fill={CORES[i % CORES.length]} />)}
                  </Pie>
                  <Legend iconType="circle" iconSize={10} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Sinistralidade vs Prêmio" subtitle="Cada ponto = 1 produto (tamanho = apólices)" height={260}>
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 16, left: 8, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" dataKey="x" name="Sinistralidade" tick={{ fontSize: 11 }} tickFormatter={v => `${v}%`} domain={[0, 100]} label={{ value: 'Sinistralidade (%)', position: 'insideBottom', offset: -5, fontSize: 11 }} />
                  <YAxis type="number" dataKey="y" name="Prêmio" tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                  <ZAxis type="number" dataKey="z" range={[60, 300]} />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    content={({ payload }) => {
                      if (!payload?.length) return null
                      const d = payload[0]?.payload as typeof scatterData[0]
                      return (
                        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
                          <div style={{ fontWeight: 600 }}>{d?.name}</div>
                          <div>Sinistralidade: {d?.x}%</div>
                          <div>Prêmio: {fmtBRL(d?.y ?? 0)}</div>
                          <div>Apólices: {d?.z}</div>
                        </div>
                      )
                    }}
                  />
                  <Scatter data={scatterData} fill="#1E3A5F" opacity={0.8} />
                </ScatterChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Tabela */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-page)' }}>
                  {['#', 'Produto', 'Apólices', 'Prêmio Total', 'Share', 'Sinistralidade'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-default)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {produtos.map((p, i) => (
                  <tr key={p.produtoId} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-page)' }}>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>#{i + 1}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 500 }}>{p.nome}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{p.apolices}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600 }}>{fmtBRL(p.premioTotal)}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: '#F3F4F6', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ width: `${p.share}%`, height: '100%', background: CORES[i % CORES.length], borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600, minWidth: 30 }}>{p.share}%</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        background: p.sinistralidade > 60 ? '#FEE2E2' : p.sinistralidade > 40 ? '#FEF3C7' : '#D1FAE5',
                        color: p.sinistralidade > 60 ? '#EF4444' : p.sinistralidade > 40 ? '#D97706' : '#10B981',
                        fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: 10,
                      }}>
                        {p.sinistralidade}%
                      </span>
                    </td>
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
