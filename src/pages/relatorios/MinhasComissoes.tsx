import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  LineChart, Line, ReferenceLine,
} from 'recharts'
import { useAuth } from '../../contexts/AuthContext'
import { PeriodoFiltroComp, usePeriodoFiltro } from '../../components/relatorios/PeriodoFiltro'
import { KpiRow } from '../../components/relatorios/KpiRow'
import { ChartCard } from '../../components/relatorios/ChartCard'
import { ExportButton, CopyLinkButton } from '../../components/relatorios/ExportButton'
import { comissoesConsolidado, producaoMensal } from '../../services/relatorios.service'
import { MOCK_COMISSOES } from '../../mocks/comissoes.mock'
import type { KpiRelatorio } from '../../types/Relatorio'

const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export default function MinhasComissoes() {
  const { user, hasRole } = useAuth()
  const navigate = useNavigate()
  const [periodo, setPeriodo] = usePeriodoFiltro()
  const corretorId = hasRole('corretor') ? (user?.id ?? undefined) : undefined

  const { data: consolidado, isLoading } = useQuery({
    queryKey: ['comissoes-consolidado', corretorId, periodo],
    queryFn: () => comissoesConsolidado(corretorId, periodo),
    staleTime: 5 * 60_000,
  })

  const { data: meses = [] } = useQuery({
    queryKey: ['producao-mensal', corretorId, periodo],
    queryFn: () => producaoMensal(corretorId, periodo),
    staleTime: 5 * 60_000,
  })

  // Comissões detalhadas
  const comissoes = MOCK_COMISSOES.filter(c => !corretorId || c.corretorId === corretorId)

  const kpis: KpiRelatorio[] = [
    { label: 'Comissão Paga', valor: consolidado?.pago ?? 0, format: 'brl', delta: 8, deltaLabel: 'vs período ant.' },
    { label: 'Aguardando Pagamento', valor: consolidado?.liberado ?? 0, format: 'brl', hint: 'liberada' },
    { label: 'Projeção 90 dias', valor: consolidado?.projecao90d ?? 0, format: 'brl', hint: 'estimativa' },
    { label: 'Total Previsto', valor: consolidado?.previsto ?? 0, format: 'brl', hint: 'competência atual' },
  ]

  // Dados do gráfico (comissão mensal estimada = 25% do prêmio)
  const chartData = meses.map(m => ({
    mes: m.mes,
    pago: Math.round(m.premioEmitido * 0.25 * 0.7),
    previsto: Math.round(m.premioEmitido * 0.25),
  }))

  // Projeção próximos 3 meses
  const avg = chartData.length > 0
    ? chartData.reduce((s, m) => s + m.previsto, 0) / chartData.length
    : 0
  const projecao = [1, 2, 3].map(i => {
    const d = new Date()
    d.setMonth(d.getMonth() + i)
    const label = d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })
    return { mes: label, projecao: Math.round(avg * (0.95 + Math.random() * 0.1)) }
  })

  const tableRows = comissoes.map(c => ({
    'Apólice': c.apoliceNumero,
    'Parcela': `${c.numeroParcela}`,
    'Valor Base': fmtBRL(c.valorBase),
    '%': `${c.percentual}%`,
    'Comissão': fmtBRL(c.valorComissao),
    'Status': c.status,
    'Competência': c.competencia,
  }))

  const statusBadge: Record<string, string> = {
    paga: '#10B981',
    liberada: '#3B82F6',
    pendente: '#F59E0B',
  }

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Minhas Comissões</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>💰 Minhas Comissões</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Comissões pagas, liberadas e projeção de recebimento</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <CopyLinkButton />
          <ExportButton relatorioId="minhas-comissoes" relatorioNome="Minhas Comissões" filtros={{ corretorId, periodo }} getData={() => tableRows} />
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

          <ChartCard title="Comissão Mensal" subtitle="Paga vs prevista (últimos meses)" height={280}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => fmtBRL(v)} />
                <Bar dataKey="pago" fill="#10B981" radius={[4,4,0,0]} name="Pago" />
                <Bar dataKey="previsto" fill="#D1FAE5" radius={[4,4,0,0]} name="Previsto" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Projeção — Próximos 90 dias" subtitle="Estimativa baseada na média histórica" height={220}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={projecao} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => fmtBRL(v)} />
                <ReferenceLine y={avg} stroke="#3B82F6" strokeDasharray="4 4" label={{ value: 'Média', position: 'right', fontSize: 11 }} />
                <Line dataKey="projecao" stroke="#3B82F6" strokeWidth={2} dot={{ r: 5 }} name="Projeção" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Tabela de comissões */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-default)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Detalhamento por parcela</span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{comissoes.length} registros</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-page)' }}>
                  {['Apólice', 'Parcela', 'Valor Base', '%', 'Comissão', 'Status', 'Competência'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-default)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comissoes.slice(0, 20).map((c, i) => (
                  <tr key={c.id} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-page)' }}>
                    <td style={{ padding: '10px 16px', fontSize: 13 }}>{c.apoliceNumero}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13 }}>{c.numeroParcela}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13 }}>{fmtBRL(c.valorBase)}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13 }}>{c.percentual}%</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 600, color: '#10B981' }}>{fmtBRL(c.valorComissao)}</td>
                    <td style={{ padding: '10px 16px' }}>
                      <span style={{ background: statusBadge[c.status] + '22', color: statusBadge[c.status] ?? '#666', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 10 }}>
                        {c.status}
                      </span>
                    </td>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{c.competencia}</td>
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
