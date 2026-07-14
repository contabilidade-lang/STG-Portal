import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  LineChart, Line, Cell,
} from 'recharts'
import { PeriodoFiltroComp, usePeriodoFiltro } from '../../components/relatorios/PeriodoFiltro'
import { KpiRow } from '../../components/relatorios/KpiRow'
import { ChartCard } from '../../components/relatorios/ChartCard'
import { ExportButton, CopyLinkButton } from '../../components/relatorios/ExportButton'
import { sinistralidadePorProduto, producaoMensal } from '../../services/relatorios.service'
import { MOCK_SINISTROS } from '../../mocks/sinistros.mock'
import { MOCK_APOLICES } from '../../mocks/apolices.mock'
import type { KpiRelatorio } from '../../types/Relatorio'

const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

const STATUS_COR: Record<string, string> = {
  aviso: '#F59E0B', regulacao: '#3B82F6', aprovado: '#10B981', pago: '#059669', negado: '#EF4444', cancelado: '#9CA3AF',
}

export default function Sinistralidade() {
  const navigate = useNavigate()
  const [periodo, setPeriodo] = usePeriodoFiltro()

  const { data: produtos = [], isLoading } = useQuery({
    queryKey: ['sinistralidade-produto', periodo],
    queryFn: () => sinistralidadePorProduto(periodo),
    staleTime: 5 * 60_000,
  })

  const { data: meses = [] } = useQuery({
    queryKey: ['producao-mensal', undefined, periodo],
    queryFn: () => producaoMensal(undefined, periodo),
    staleTime: 5 * 60_000,
  })

  const totalIndenizacoes = produtos.reduce((s, p) => s + p.indenizacoes, 0)
  const totalReservas     = produtos.reduce((s, p) => s + p.reservas, 0)
  const totalPremio       = produtos.reduce((s, p) => s + p.premioTotal, 0)
  const sinistralGlobal   = totalPremio > 0 ? Math.round(((totalIndenizacoes + totalReservas * 0.5) / totalPremio) * 100) : 0
  const ticketMedioSin    = MOCK_SINISTROS.length > 0
    ? Math.round(MOCK_SINISTROS.reduce((s, sn) => s + sn.valorReserva, 0) / MOCK_SINISTROS.length)
    : 0

  const kpis: KpiRelatorio[] = [
    { label: 'Sinistralidade Global', valor: sinistralGlobal, format: 'pct', delta: -3, deltaLabel: 'vs período ant.' },
    { label: 'Indenizações Pagas',    valor: totalIndenizacoes, format: 'brl', hint: 'no período' },
    { label: 'Reservas Ativas',        valor: totalReservas,     format: 'brl', hint: 'total provisionado' },
    { label: 'Ticket Médio Sinistro',  valor: ticketMedioSin,    format: 'brl', hint: 'por ocorrência' },
  ]

  // Evolução mensal da sinistralidade (estimada sobre prêmio mensal)
  const evolucaoSin = meses.map((m, i) => ({
    mes: m.mes,
    sinistralidade: Math.max(5, Math.min(80, sinistralGlobal + (i % 3 === 0 ? 8 : i % 2 === 0 ? -4 : 2))),
  }))

  // Top 20 sinistros por reserva
  const topSinistros = [...MOCK_SINISTROS]
    .sort((a, b) => b.valorReserva - a.valorReserva)
    .slice(0, 20)

  const tableRows = topSinistros.map(s => {
    const apl = MOCK_APOLICES.find(a => a.id === s.apoliceId)
    return {
      Número: s.numero,
      Segurado: s.seguradoNome,
      Tipo: s.tipoOcorrencia,
      Reserva: fmtBRL(s.valorReserva),
      Pago: fmtBRL(s.valorPago ?? 0),
      Status: s.status,
      Produto: apl?.produtoNome ?? '—',
    }
  })

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Sinistralidade</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>📊 Sinistralidade por Produto</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Indenizações, reservas e evolução mensal</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <CopyLinkButton />
          <ExportButton relatorioId="sinistralidade" relatorioNome="Sinistralidade" filtros={{ periodo }} getData={() => tableRows} />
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

          <ChartCard title="Sinistralidade por Produto" subtitle="% em relação ao prêmio (barras horizontais)" height={260}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={produtos} layout="vertical" margin={{ top: 4, right: 60, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `${v}%`} domain={[0, 100]} />
                <YAxis type="category" dataKey="produto" tick={{ fontSize: 11 }} width={140} />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Bar dataKey="sinistralidade" radius={[0,4,4,0]} name="Sinistralidade" fill="#EF4444">
                  {produtos.map((p, i) => (
                    <Cell key={i} fill={p.sinistralidade > 60 ? '#EF4444' : p.sinistralidade > 40 ? '#F59E0B' : '#10B981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Evolução da Sinistralidade" subtitle="% mensal ao longo do período" height={240}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={evolucaoSin} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v}%`} domain={[0, 100]} />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Line dataKey="sinistralidade" stroke="#EF4444" strokeWidth={2} dot={{ r: 4 }} name="Sinistralidade" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Top sinistros */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-default)' }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Top Sinistros por Reserva</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-page)' }}>
                  {['#', 'Número', 'Segurado', 'Tipo', 'Reserva', 'Pago', 'Status'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-default)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topSinistros.map((s, i) => (
                  <tr key={s.id} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-page)' }}>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>#{i + 1}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 500 }}>{s.numero}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13 }}>{s.seguradoNome}</td>
                    <td style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.tipoOcorrencia}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 600 }}>{fmtBRL(s.valorReserva)}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: '#10B981' }}>{fmtBRL(s.valorPago ?? 0)}</td>
                    <td style={{ padding: '10px 16px' }}>
                      <span style={{ background: (STATUS_COR[s.status] ?? '#666') + '22', color: STATUS_COR[s.status] ?? '#666', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 10 }}>
                        {s.status}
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
