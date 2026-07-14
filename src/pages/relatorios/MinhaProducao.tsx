import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { useAuth } from '../../contexts/AuthContext'
import { PeriodoFiltroComp, usePeriodoFiltro } from '../../components/relatorios/PeriodoFiltro'
import { KpiRow } from '../../components/relatorios/KpiRow'
import { ChartCard } from '../../components/relatorios/ChartCard'
import { ExportButton, CopyLinkButton } from '../../components/relatorios/ExportButton'
import { producaoMensal, deltaProducao, rankingProdutos } from '../../services/relatorios.service'
import type { KpiRelatorio } from '../../types/Relatorio'

const CORES = ['#1E3A5F','#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6']

const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

function TooltipBRL({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{label}</div>
      <div>{fmtBRL(payload[0].value)}</div>
    </div>
  )
}

export default function MinhaProducao() {
  const { user, hasRole } = useAuth()
  const navigate = useNavigate()
  const [periodo, setPeriodo] = usePeriodoFiltro()

  // Para corretores, filtra pelo seu ID. Para backoffice/admin, mostra tudo
  const corretorId = hasRole('corretor') ? (user?.id ?? undefined) : undefined

  const { data: meses = [], isLoading } = useQuery({
    queryKey: ['producao-mensal', corretorId, periodo],
    queryFn: () => producaoMensal(corretorId, periodo),
    staleTime: 5 * 60_000,
  })

  const { data: delta } = useQuery({
    queryKey: ['delta-producao', corretorId, periodo],
    queryFn: () => deltaProducao(corretorId, periodo),
    staleTime: 5 * 60_000,
  })

  const { data: produtos = [] } = useQuery({
    queryKey: ['ranking-produtos', periodo],
    queryFn: () => rankingProdutos(periodo),
    staleTime: 5 * 60_000,
  })

  const premioTotal  = meses.reduce((s, m) => s + m.premioEmitido, 0)
  const totalApolices = meses.reduce((s, m) => s + m.contagemApolices, 0)
  const ticketMedio  = totalApolices > 0 ? Math.round(premioTotal / totalApolices) : 0

  const kpis: KpiRelatorio[] = [
    { label: 'Prêmio Emitido', valor: premioTotal, format: 'brl', delta: delta?.delta, deltaLabel: 'vs período ant.', hint: '' },
    { label: 'Apólices', valor: totalApolices, format: 'number', hint: 'emitidas no período' },
    { label: 'Ticket Médio', valor: ticketMedio, format: 'brl', hint: 'por apólice' },
    { label: 'Meses', valor: meses.length, format: 'number', hint: 'no período selecionado' },
  ]

  const tableRows = meses.map(m => ({
    Mês: m.mes,
    Apólices: m.contagemApolices,
    'Prêmio Emitido': fmtBRL(m.premioEmitido),
  }))

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
          {hasRole('corretor') ? 'Minha Produção' : 'Produção do Corretor'}
        </span>
      </div>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            📈 {hasRole('corretor') ? 'Minha Produção' : 'Produção do Corretor'}
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            {hasRole('corretor') ? `${user?.name} — ` : ''}Prêmio emitido, apólices e ticket médio
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <CopyLinkButton />
          <ExportButton
            relatorioId="minha-producao"
            relatorioNome="Minha Produção"
            filtros={{ corretorId, periodo }}
            getData={() => tableRows}
          />
        </div>
      </div>

      {/* Filtro de período */}
      <div style={{ marginBottom: 24 }}>
        <PeriodoFiltroComp value={periodo} onChange={setPeriodo} />
      </div>

      {/* KPIs */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}>Carregando…</div>
      ) : (
        <>
          <KpiRow kpis={kpis} />

          {/* Gráfico barras — Produção mensal */}
          <ChartCard
            title="Produção Mensal"
            subtitle="Prêmio emitido por mês"
            height={280}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={meses} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<TooltipBRL />} />
                <Bar dataKey="premioEmitido" fill="#1E3A5F" radius={[4,4,0,0]} name="Prêmio" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Gráfico pizza — por produto */}
          <ChartCard
            title="Distribuição por Produto"
            subtitle="Share de prêmio no período"
            height={260}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={produtos.slice(0, 6)}
                  dataKey="premioTotal"
                  nameKey="nome"
                  cx="40%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, percent }: { name: string; percent: number }) =>
                    `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {produtos.slice(0, 6).map((_, i) => (
                    <Cell key={i} fill={CORES[i % CORES.length]} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Tabela */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-page)' }}>
                  {['Mês', 'Apólices', 'Prêmio Emitido'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: h === 'Mês' ? 'left' : 'right', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-default)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {meses.map((m, i) => (
                  <tr key={m.mesISO} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-page)' }}>
                    <td style={{ padding: '12px 16px', fontSize: 14, color: 'var(--text-primary)' }}>{m.mes}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, color: 'var(--text-primary)', textAlign: 'right' }}>{m.contagemApolices}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, color: 'var(--text-primary)', textAlign: 'right', fontWeight: 600 }}>{fmtBRL(m.premioEmitido)}</td>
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
