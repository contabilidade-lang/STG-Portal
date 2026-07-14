import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { PeriodoFiltroComp, usePeriodoFiltro } from '../../components/relatorios/PeriodoFiltro'
import { KpiRow } from '../../components/relatorios/KpiRow'
import { ChartCard } from '../../components/relatorios/ChartCard'
import { ExportButton, CopyLinkButton } from '../../components/relatorios/ExportButton'
import { producaoMensal, deltaProducao, rankingProdutos } from '../../services/relatorios.service'
import type { KpiRelatorio } from '../../types/Relatorio'

const CORES = ['#1E3A5F','#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6']
const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export default function ProducaoGlobal() {
  const navigate = useNavigate()
  const [periodo, setPeriodo] = usePeriodoFiltro()

  const { data: meses = [], isLoading } = useQuery({
    queryKey: ['producao-global', periodo],
    queryFn: () => producaoMensal(undefined, periodo),
    staleTime: 5 * 60_000,
  })

  const { data: delta } = useQuery({
    queryKey: ['delta-global', periodo],
    queryFn: () => deltaProducao(undefined, periodo),
    staleTime: 5 * 60_000,
  })

  const { data: produtos = [] } = useQuery({
    queryKey: ['ranking-produtos', periodo],
    queryFn: () => rankingProdutos(periodo),
    staleTime: 5 * 60_000,
  })

  const premioTotal   = meses.reduce((s, m) => s + m.premioEmitido, 0)
  const totalApolices = meses.reduce((s, m) => s + m.contagemApolices, 0)
  const ticketMedio   = totalApolices > 0 ? Math.round(premioTotal / totalApolices) : 0

  const kpis: KpiRelatorio[] = [
    { label: 'Prêmio Global',      valor: premioTotal,   format: 'brl', delta: delta?.delta, deltaLabel: 'vs período ant.' },
    { label: 'Total Apólices',     valor: totalApolices, format: 'number', hint: 'no período' },
    { label: 'Ticket Médio',       valor: ticketMedio,   format: 'brl', hint: 'por apólice' },
    { label: 'Produtos Ativos',    valor: produtos.length, format: 'number', hint: 'com emissões' },
  ]

  const tableRows = meses.map(m => ({
    Mês: m.mes,
    Apólices: m.contagemApolices,
    'Prêmio Emitido': fmtBRL(m.premioEmitido),
  }))

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Produção Global</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>🏢 Produção Global</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Visão consolidada de toda a carteira — todas as corretoras</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <CopyLinkButton />
          <ExportButton relatorioId="producao-global" relatorioNome="Produção Global" filtros={{ periodo }} getData={() => tableRows} />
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

          <ChartCard title="Produção Mensal Global" subtitle="Prêmio emitido — todas as corretoras" height={280}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={meses} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => fmtBRL(v)} />
                <Bar dataKey="premioEmitido" fill="#1E3A5F" radius={[4,4,0,0]} name="Prêmio" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <ChartCard title="Share por Produto" subtitle="Distribuição de prêmio" height={240}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={produtos} dataKey="premioTotal" nameKey="nome" cx="50%" cy="50%" outerRadius={90}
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

            <ChartCard title="Apólices por Mês" subtitle="Quantidade emitida" height={240}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={meses} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="contagemApolices" fill="#3B82F6" radius={[4,4,0,0]} name="Apólices" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Tabela mensal */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-page)' }}>
                  {['Mês', 'Apólices', 'Prêmio Emitido'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: h === 'Mês' ? 'left' : 'right', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-default)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {meses.map((m, i) => (
                  <tr key={m.mesISO} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-page)' }}>
                    <td style={{ padding: '12px 16px', fontSize: 14 }}>{m.mes}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, textAlign: 'right' }}>{m.contagemApolices}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, textAlign: 'right', fontWeight: 600 }}>{fmtBRL(m.premioEmitido)}</td>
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
