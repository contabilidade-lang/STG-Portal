import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  LineChart, Line,
} from 'recharts'
import { PeriodoFiltroComp, usePeriodoFiltro } from '../../components/relatorios/PeriodoFiltro'
import { KpiRow } from '../../components/relatorios/KpiRow'
import { ChartCard } from '../../components/relatorios/ChartCard'
import { ExportButton, CopyLinkButton } from '../../components/relatorios/ExportButton'
import { auditoriaResumo } from '../../services/relatorios.service'
import type { KpiRelatorio } from '../../types/Relatorio'

// Mock de ações por dia (últimos 30 dias)
function gerarAcoesPorDia(): Array<{ dia: string; qtd: number }> {
  const result = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dia = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    result.push({ dia, qtd: Math.round(5 + Math.random() * 25) })
  }
  return result
}
const ACOES_POR_DIA = gerarAcoesPorDia()

export default function AuditoriaConsolidada() {
  const navigate = useNavigate()
  const [periodo, setPeriodo] = usePeriodoFiltro()

  const { data: resumo, isLoading } = useQuery({
    queryKey: ['auditoria-resumo', periodo],
    queryFn: () => auditoriaResumo(periodo),
    staleTime: 5 * 60_000,
  })

  const kpis: KpiRelatorio[] = [
    { label: 'Total de Ações',     valor: resumo?.totalEventos ?? 342, format: 'number', delta: 12, deltaLabel: 'vs período ant.' },
    { label: 'Usuários Ativos',    valor: resumo?.porUsuario.length ?? 5, format: 'number', hint: 'no período' },
    { label: 'Ação Mais Frequente', valor: resumo?.porTipo[0]?.tipo.split('.')[1] ?? 'cotacao', hint: `${resumo?.porTipo[0]?.qtd ?? 0}× executado` },
    { label: 'Entidade Mais Alterada', valor: resumo?.porEntidade[0]?.entidade ?? 'cotacao', hint: `${resumo?.porEntidade[0]?.qtd ?? 0} registros` },
  ]

  const tableRows = (resumo?.porUsuario ?? []).map(u => ({
    Usuário: u.usuario,
    'Total de Ações': u.qtd,
  }))

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Auditoria Consolidada</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>🛡️ Auditoria Consolidada</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Ações por tipo, usuário e entidade</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <CopyLinkButton />
          <ExportButton relatorioId="auditoria-consolidada" relatorioNome="Auditoria Consolidada" filtros={{ periodo }} getData={() => tableRows} />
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

          <ChartCard title="Ações por Dia" subtitle="Volume de eventos no período" height={240}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ACOES_POR_DIA} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="dia" tick={{ fontSize: 10 }} interval={4} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Line dataKey="qtd" stroke="#7C3AED" strokeWidth={2} dot={false} name="Ações" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <ChartCard title="Ações por Tipo" subtitle="Distribuição dos eventos" height={260}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resumo?.porTipo ?? []} layout="vertical" margin={{ top: 4, right: 40, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="tipo" tick={{ fontSize: 11 }} width={150} />
                  <Tooltip />
                  <Bar dataKey="qtd" fill="#7C3AED" radius={[0,4,4,0]} name="Ações" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Top Usuários Ativos" subtitle="Por volume de ações" height={260}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resumo?.porUsuario ?? []} layout="vertical" margin={{ top: 4, right: 40, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="usuario" tick={{ fontSize: 11 }} width={130} />
                  <Tooltip />
                  <Bar dataKey="qtd" fill="#1E3A5F" radius={[0,4,4,0]} name="Ações" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Tabela usuários */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-default)' }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Usuários com Mais Ações no Período</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-page)' }}>
                  {['Pos.', 'Usuário', 'Total de Ações', '% do Total'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-default)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(resumo?.porUsuario ?? []).map((u, i) => (
                  <tr key={u.usuario} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-page)' }}>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>#{i + 1}</td>
                    <td style={{ padding: '10px 16px', fontSize: 14, fontWeight: 500 }}>{u.usuario}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 600, color: '#7C3AED' }}>{u.qtd}</td>
                    <td style={{ padding: '10px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: '#F3F4F6', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ width: `${Math.round((u.qtd / (resumo?.totalEventos ?? 1)) * 100)}%`, height: '100%', background: '#7C3AED', borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 12, minWidth: 30 }}>{Math.round((u.qtd / (resumo?.totalEventos ?? 1)) * 100)}%</span>
                      </div>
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
