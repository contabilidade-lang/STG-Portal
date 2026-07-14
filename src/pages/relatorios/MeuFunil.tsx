import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from 'recharts'
import { useAuth } from '../../contexts/AuthContext'
import { PeriodoFiltroComp, usePeriodoFiltro } from '../../components/relatorios/PeriodoFiltro'
import { KpiRow } from '../../components/relatorios/KpiRow'
import { ChartCard } from '../../components/relatorios/ChartCard'
import { ExportButton, CopyLinkButton } from '../../components/relatorios/ExportButton'
import { funilConversao, producaoMensal } from '../../services/relatorios.service'
import { MOCK_COTACOES } from '../../mocks/cotacoes.mock'
import type { KpiRelatorio } from '../../types/Relatorio'

const STATUS_LABEL: Record<string, string> = {
  rascunho: 'Rascunho',
  em_subscricao: 'Em Subscrição',
  aprovada: 'Aprovada',
  emitida: 'Emitida',
  recusada: 'Recusada',
  cancelada: 'Cancelada',
}

const STATUS_COR: Record<string, string> = {
  rascunho: '#9CA3AF',
  em_subscricao: '#F59E0B',
  aprovada: '#3B82F6',
  emitida: '#10B981',
  recusada: '#EF4444',
  cancelada: '#6B7280',
}

export default function MeuFunil() {
  const { user, hasRole } = useAuth()
  const navigate = useNavigate()
  const [periodo, setPeriodo] = usePeriodoFiltro()
  const corretorId = hasRole('corretor') ? (user?.id ?? undefined) : undefined

  const { data: funil, isLoading } = useQuery({
    queryKey: ['funil-conversao', corretorId, periodo],
    queryFn: () => funilConversao(corretorId, periodo),
    staleTime: 5 * 60_000,
  })

  const { data: meses = [] } = useQuery({
    queryKey: ['producao-mensal', corretorId, periodo],
    queryFn: () => producaoMensal(corretorId, periodo),
    staleTime: 5 * 60_000,
  })

  const cotacoesCorretor = MOCK_COTACOES.filter(c => !corretorId || c.corretorId === corretorId)
  const perdidas = cotacoesCorretor.filter(c => c.status === 'recusada' || c.status === 'cancelada').length
  const tempoMedioFechamento = 12 // dias (mock)

  const kpis: KpiRelatorio[] = [
    { label: 'Taxa de Conversão', valor: funil?.taxaConversao ?? 0, format: 'pct', delta: 5, deltaLabel: 'vs período ant.' },
    { label: 'Tempo Médio Fechamento', valor: `${tempoMedioFechamento} dias`, hint: 'da cotação à emissão' },
    { label: 'Cotações Perdidas', valor: perdidas, format: 'number', hint: 'recusadas + canceladas' },
    { label: 'Total Cotações', valor: funil?.cotacoes ?? 0, format: 'number', hint: 'no período' },
  ]

  // Taxa de conversão mensal (simulada com base no prêmio)
  const taxaMensal = meses.map(m => ({
    mes: m.mes,
    taxa: m.contagemApolices > 0 ? Math.min(60, Math.round(30 + m.contagemApolices * 5 + Math.random() * 10)) : 0,
  }))

  const etapasFunil = [
    { label: 'Cotações',        qtd: funil?.cotacoes      ?? 0, cor: '#3B82F6', pct: 100 },
    { label: 'Em Subscrição',   qtd: funil?.emSubscricao  ?? 0, cor: '#F59E0B', pct: funil ? Math.round((funil.emSubscricao / Math.max(funil.cotacoes, 1)) * 100) : 0 },
    { label: 'Aprovadas',       qtd: funil?.aprovadas     ?? 0, cor: '#8B5CF6', pct: funil ? Math.round((funil.aprovadas    / Math.max(funil.cotacoes, 1)) * 100) : 0 },
    { label: 'Emitidas',        qtd: funil?.emitidas      ?? 0, cor: '#10B981', pct: funil ? Math.round((funil.emitidas     / Math.max(funil.cotacoes, 1)) * 100) : 0 },
  ]

  const tableRows = cotacoesCorretor.slice(0, 20).map(c => ({
    Cotação: c.numero,
    Segurado: c.seguradoNome,
    Produto: c.produtoNome,
    Status: STATUS_LABEL[c.status] ?? c.status,
    'Criado em': c.criadoEm,
  }))

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Meu Funil de Conversão</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>🔄 Meu Funil de Conversão</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Cotações → subscrição → aprovação → emissão</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <CopyLinkButton />
          <ExportButton relatorioId="meu-funil" relatorioNome="Funil de Conversão" filtros={{ corretorId, periodo }} getData={() => tableRows} />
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

          {/* Funil visual */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, padding: '24px 32px', marginBottom: 20 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 20 }}>Funil de Conversão</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
              {etapasFunil.map((e, i) => (
                <div key={i} style={{
                  width: `${Math.max(25, e.pct)}%`,
                  background: e.cor,
                  borderRadius: 8,
                  padding: '12px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'width 0.5s ease',
                }}>
                  <span style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>{e.label}</span>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>{e.qtd}</span>
                    <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginLeft: 6 }}>{e.pct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <ChartCard title="Taxa de Conversão Mensal" subtitle="% de cotações convertidas em emissão" height={240}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={taxaMensal} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v}%`} domain={[0, 80]} />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Line dataKey="taxa" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} name="Conversão" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Tabela últimas 20 cotações */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-default)' }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Últimas 20 Cotações</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-page)' }}>
                  {['Cotação', 'Segurado', 'Produto', 'Status', 'Criado em'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-default)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cotacoesCorretor.slice(0, 20).map((c, i) => (
                  <tr key={c.id} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-page)' }}>
                    <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 500, color: 'var(--stg-navy)' }}>#{c.numero}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13 }}>{c.seguradoNome}</td>
                    <td style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-secondary)' }}>{c.produtoNome}</td>
                    <td style={{ padding: '10px 16px' }}>
                      <span style={{ background: (STATUS_COR[c.status] ?? '#666') + '22', color: STATUS_COR[c.status] ?? '#666', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 10 }}>
                        {STATUS_LABEL[c.status] ?? c.status}
                      </span>
                    </td>
                    <td style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-secondary)' }}>{c.criadoEm}</td>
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
