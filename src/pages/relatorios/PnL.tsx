import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from 'recharts'
import { PeriodoFiltroComp, usePeriodoFiltro } from '../../components/relatorios/PeriodoFiltro'
import { KpiRow } from '../../components/relatorios/KpiRow'
import { ChartCard } from '../../components/relatorios/ChartCard'
import { ExportButton, CopyLinkButton } from '../../components/relatorios/ExportButton'
import { producaoMensal, sinistralidadePorProduto } from '../../services/relatorios.service'
import type { KpiRelatorio } from '../../types/Relatorio'

const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

// Custos fixos mensais simulados
const CUSTO_FIXO_MENSAL = 45_000

export default function PnL() {
  const navigate = useNavigate()
  const [periodo, setPeriodo] = usePeriodoFiltro()

  const { data: meses = [], isLoading } = useQuery({
    queryKey: ['producao-mensal', undefined, periodo],
    queryFn: () => producaoMensal(undefined, periodo),
    staleTime: 5 * 60_000,
  })

  const { data: produtos = [] } = useQuery({
    queryKey: ['sinistralidade-pnl', periodo],
    queryFn: () => sinistralidadePorProduto(periodo),
    staleTime: 5 * 60_000,
  })

  // P&L simplificado
  // Receita = prêmio × 25% (comissão da corretora)
  // Custo variável = comissões pagas aos corretores (15% do prêmio)
  // Custo fixo = CUSTO_FIXO_MENSAL × meses
  const totalPremio    = meses.reduce((s, m) => s + m.premioEmitido, 0)
  const receitaBruta   = Math.round(totalPremio * 0.25)
  const comissoesPagas = Math.round(totalPremio * 0.15)
  const custoFixo      = CUSTO_FIXO_MENSAL * Math.max(meses.length, 1)
  const lucroEstimado  = receitaBruta - comissoesPagas - custoFixo
  const margem         = receitaBruta > 0 ? Math.round((lucroEstimado / receitaBruta) * 100) : 0

  const kpis: KpiRelatorio[] = [
    { label: 'Receita Bruta',     valor: receitaBruta,   format: 'brl', delta: 8, deltaLabel: 'vs período ant.' },
    { label: 'Comissões Pagas',   valor: comissoesPagas, format: 'brl', hint: 'custo variável' },
    { label: 'Custos Fixos',      valor: custoFixo,      format: 'brl', hint: `${meses.length} meses` },
    { label: 'Lucro Estimado',    valor: lucroEstimado,  format: 'brl', hint: `Margem: ${margem}%`, delta: margem > 0 ? 5 : -5 },
  ]

  // Dados mensais para o gráfico
  const chartData = meses.map(m => {
    const rec  = Math.round(m.premioEmitido * 0.25)
    const var_ = Math.round(m.premioEmitido * 0.15)
    const fix  = CUSTO_FIXO_MENSAL
    return {
      mes: m.mes,
      receita: rec,
      custoVariavel: var_,
      custoFixo: fix,
      lucro: rec - var_ - fix,
    }
  })

  // Breakdown por produto
  const breakdownProduto = produtos.map(p => {
    const rec   = Math.round(p.premioTotal * 0.25)
    const custo = Math.round(p.premioTotal * 0.15 + p.indenizacoes * 0.05)
    const lucro = rec - custo
    const mg    = rec > 0 ? Math.round((lucro / rec) * 100) : 0
    return { produto: p.produto, receita: rec, custo, lucro, margem: mg }
  })

  const tableRows = breakdownProduto.map(p => ({
    Produto: p.produto,
    Receita: fmtBRL(p.receita),
    Custo: fmtBRL(p.custo),
    Lucro: fmtBRL(p.lucro),
    'Margem': `${p.margem}%`,
  }))

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>P&L da Corretora</span>
      </div>

      {/* Banner demonstrativo */}
      <div style={{ background: '#FEF3C7', border: '1px solid #F59E0B', borderRadius: 10, padding: '10px 16px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>⚠️</span>
        <span style={{ fontSize: 13, color: '#92400E' }}>
          <strong>Modo demonstrativo.</strong> Números baseados em dados mockados do portal. Não representa informação financeira real.
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>💼 P&L da Corretora</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Receita, custo, margem e projeção</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <CopyLinkButton />
          <ExportButton relatorioId="pnl" relatorioNome="P&L da Corretora" filtros={{ periodo }} getData={() => tableRows} />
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

          <ChartCard title="Receita vs Custo Mensal" subtitle="Barras agrupadas — receita, custo variável e lucro" height={300}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => fmtBRL(v)} />
                <Bar dataKey="receita"       fill="#10B981" radius={[4,4,0,0]} name="Receita" />
                <Bar dataKey="custoVariavel" fill="#F59E0B" radius={[4,4,0,0]} name="Custo Variável" />
                <Bar dataKey="custoFixo"     fill="#EF4444" radius={[4,4,0,0]} name="Custo Fixo" />
                <Bar dataKey="lucro"         fill="#1E3A5F" radius={[4,4,0,0]} name="Lucro" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Breakdown por produto */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-default)' }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Breakdown por Produto</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-page)' }}>
                  {['Produto', 'Receita', 'Custo', 'Lucro', 'Margem'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-default)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {breakdownProduto.map((p, i) => (
                  <tr key={p.produto} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-page)' }}>
                    <td style={{ padding: '10px 16px', fontSize: 14, fontWeight: 500 }}>{p.produto}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: '#10B981', fontWeight: 600 }}>{fmtBRL(p.receita)}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: '#EF4444' }}>{fmtBRL(p.custo)}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 700, color: p.lucro >= 0 ? '#059669' : '#DC2626' }}>{fmtBRL(p.lucro)}</td>
                    <td style={{ padding: '10px 16px' }}>
                      <span style={{
                        background: p.margem > 20 ? '#D1FAE5' : p.margem > 0 ? '#FEF3C7' : '#FEE2E2',
                        color: p.margem > 20 ? '#059669' : p.margem > 0 ? '#D97706' : '#DC2626',
                        fontSize: 12, fontWeight: 700, padding: '2px 8px', borderRadius: 10,
                      }}>
                        {p.margem}%
                      </span>
                    </td>
                  </tr>
                ))}
                {/* Totais */}
                <tr style={{ background: 'var(--bg-page)', fontWeight: 700, borderTop: '2px solid var(--border-default)' }}>
                  <td style={{ padding: '12px 16px', fontSize: 14 }}>TOTAL</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#10B981', fontWeight: 700 }}>{fmtBRL(receitaBruta)}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#EF4444', fontWeight: 700 }}>{fmtBRL(comissoesPagas + custoFixo)}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: lucroEstimado >= 0 ? '#059669' : '#DC2626' }}>{fmtBRL(lucroEstimado)}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ background: margem > 0 ? '#D1FAE5' : '#FEE2E2', color: margem > 0 ? '#059669' : '#DC2626', fontSize: 12, fontWeight: 700, padding: '2px 8px', borderRadius: 10 }}>
                      {margem}%
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
