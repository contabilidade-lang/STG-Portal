import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Cell,
} from 'recharts'
import { PeriodoFiltroComp, usePeriodoFiltro } from '../../components/relatorios/PeriodoFiltro'
import { KpiRow } from '../../components/relatorios/KpiRow'
import { ChartCard } from '../../components/relatorios/ChartCard'
import { ExportButton, CopyLinkButton } from '../../components/relatorios/ExportButton'
import { slaMedio } from '../../services/relatorios.service'
import type { KpiRelatorio } from '../../types/Relatorio'

// SLA por tipo de processo (mock realista)
const SLA_POR_TIPO = [
  { tipo: 'Subscrição',   medioHoras: 18, sla: 48, dentro: 82, fora: 18 },
  { tipo: 'Regulação',    medioHoras: 42, sla: 72, dentro: 71, fora: 29 },
  { tipo: 'Documentação', medioHoras: 8,  sla: 24, dentro: 91, fora: 9  },
  { tipo: 'Endosso',      medioHoras: 12, sla: 48, dentro: 87, fora: 13 },
]

// Itens que estouraram SLA (mock)
const ESTOURO_SLA = [
  { id: 'cot-003', tipo: 'Subscrição',   responsavel: 'Ana Lima',       diasAtraso: 3, entidade: 'COT-003' },
  { id: 'sin-002', tipo: 'Regulação',    responsavel: 'Paulo Siqueira', diasAtraso: 5, entidade: 'SN-002'  },
  { id: 'cot-008', tipo: 'Documentação', responsavel: 'Ana Lima',       diasAtraso: 1, entidade: 'COT-008' },
]

export default function SlaOperacional() {
  const navigate = useNavigate()
  const [periodo, setPeriodo] = usePeriodoFiltro()

  const { data: sla, isLoading } = useQuery({
    queryKey: ['sla-medio', periodo],
    queryFn: () => slaMedio('todos', periodo),
    staleTime: 5 * 60_000,
  })

  const kpis: KpiRelatorio[] = [
    { label: 'SLA Médio Subscrição', valor: '18h', hint: 'target: 48h', delta: -5, deltaLabel: 'vs mês ant.' },
    { label: 'SLA Médio Regulação',  valor: '42h', hint: 'target: 72h', delta: 8  },
    { label: 'Dentro do SLA',        valor: sla?.dentroSLA ?? 76, format: 'pct', delta: 3  },
    { label: 'Estourados no período', valor: ESTOURO_SLA.length, format: 'number', hint: 'requerem ação' },
  ]

  const tableRows = ESTOURO_SLA.map(e => ({
    Entidade: e.entidade,
    Tipo: e.tipo,
    Responsável: e.responsavel,
    'Dias Atraso': e.diasAtraso,
  }))

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>SLA Operacional</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>⏱️ SLA Operacional</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Tempos médios, distribuição de prazo e itens estourados</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <CopyLinkButton />
          <ExportButton relatorioId="sla-operacional" relatorioNome="SLA Operacional" filtros={{ periodo }} getData={() => tableRows} />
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
            <ChartCard title="Distribuição de Tempos" subtitle="Quantidade por faixa de prazo" height={260}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sla?.distribuicao ?? []} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="faixa" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="qtd" radius={[4,4,0,0]} name="Processos" fill="#3B82F6">
                    {sla?.distribuicao.map((d, i) => (
                      <Cell key={i} fill={i < 2 ? '#10B981' : i < 4 ? '#F59E0B' : '#EF4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="SLA por Tipo de Processo" subtitle="Horas médias vs target" height={260}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SLA_POR_TIPO} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="tipo" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v}h`} />
                  <Tooltip formatter={(v: number) => `${v}h`} />
                  <Bar dataKey="medioHoras" fill="#3B82F6" radius={[4,4,0,0]} name="Média real" />
                  <Bar dataKey="sla" fill="#D1D5DB" radius={[4,4,0,0]} name="Target SLA" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Itens estourados */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-default)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                🚨 Itens que Estouraram SLA no Período
              </span>
              <span style={{ fontSize: 12, background: '#FEE2E2', color: '#EF4444', padding: '2px 8px', borderRadius: 10, fontWeight: 600 }}>
                {ESTOURO_SLA.length} pendentes
              </span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-page)' }}>
                  {['Entidade', 'Tipo', 'Responsável', 'Dias de Atraso', 'Ação'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-default)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ESTOURO_SLA.map((e, i) => (
                  <tr key={e.id} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-page)' }}>
                    <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 500, color: 'var(--stg-navy)' }}>{e.entidade}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13 }}>{e.tipo}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13 }}>{e.responsavel}</td>
                    <td style={{ padding: '10px 16px' }}>
                      <span style={{ background: '#FEE2E2', color: '#EF4444', fontSize: 12, fontWeight: 700, padding: '2px 10px', borderRadius: 10 }}>
                        +{e.diasAtraso}d
                      </span>
                    </td>
                    <td style={{ padding: '10px 16px' }}>
                      <button
                        style={{ fontSize: 12, padding: '4px 12px', background: 'var(--stg-navy)', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
                        onClick={() => navigate(e.tipo === 'Regulação' ? `/sinistros/${e.id}` : `/gestao/subscricao/${e.id}`)}
                      >
                        Abrir
                      </button>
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
