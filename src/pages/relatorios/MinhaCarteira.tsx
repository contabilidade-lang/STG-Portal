import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  PieChart, Pie, Cell, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts'
import { useAuth } from '../../contexts/AuthContext'
import { KpiRow } from '../../components/relatorios/KpiRow'
import { ChartCard } from '../../components/relatorios/ChartCard'
import { ExportButton, CopyLinkButton } from '../../components/relatorios/ExportButton'
import { rankingProdutos, sinistralidadePorProduto } from '../../services/relatorios.service'
import { MOCK_APOLICES } from '../../mocks/apolices.mock'
import { MOCK_SINISTROS } from '../../mocks/sinistros.mock'
import type { KpiRelatorio } from '../../types/Relatorio'

const CORES = ['#1E3A5F','#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6']
const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export default function MinhaCarteira() {
  const { user, hasRole } = useAuth()
  const navigate = useNavigate()
  const corretorId = hasRole('corretor') ? (user?.id ?? undefined) : undefined

  // Apólices do corretor
  const apolicesCorretor = MOCK_APOLICES.filter(a =>
    a.status === 'ativa' && (!corretorId || a.corretorId === corretorId)
  )

  const premioAnual = apolicesCorretor.reduce((s, a) => s + a.premioTotal, 0)

  // Sinistralidade da carteira
  const sinistrosCorretor = MOCK_SINISTROS.filter(s => {
    const apl = MOCK_APOLICES.find(a => a.id === s.apoliceId)
    return !corretorId || apl?.corretorId === corretorId
  })
  const totalSinistros = sinistrosCorretor.reduce((s, sn) => s + (sn.valorPago ?? 0) + sn.valorReserva * 0.5, 0)
  const sinistralidade = premioAnual > 0 ? Math.round((totalSinistros / premioAnual) * 100) : 0

  const kpis: KpiRelatorio[] = [
    { label: 'Apólices Ativas', valor: apolicesCorretor.length, format: 'number', hint: 'na carteira' },
    { label: 'Prêmio Anual Total', valor: premioAnual, format: 'brl', delta: 12, deltaLabel: 'vs ano ant.' },
    { label: 'Sinistralidade', valor: sinistralidade, format: 'pct', hint: 'da carteira', delta: -3 },
    { label: 'LTV Médio', valor: Math.round(premioAnual / Math.max(apolicesCorretor.length, 1) * 3), format: 'brl', hint: 'estimativa 3 anos' },
  ]

  const { data: produtos = [] } = useQuery({
    queryKey: ['ranking-produtos-carteira'],
    queryFn: () => rankingProdutos({ tipo: '12m' }),
    staleTime: 5 * 60_000,
  })

  // Distribuição por ramo
  const ramoMap = new Map<string, number>()
  apolicesCorretor.forEach(a => {
    ramoMap.set(a.produtoNome, (ramoMap.get(a.produtoNome) ?? 0) + a.premioTotal)
  })
  const ramosData = [...ramoMap.entries()].map(([name, value]) => ({ name: name.split(' — ')[0], value }))

  // Envelhecimento (anos de vigência)
  const envelhecimento = [0, 1, 2, 3].map(anos => ({
    faixa: `${anos}-${anos + 1} ano${anos > 0 ? 's' : ''}`,
    qtd: apolicesCorretor.filter(a => {
      const inicio = new Date(a.vigenciaInicio)
      const diff = (Date.now() - inicio.getTime()) / (1000 * 60 * 60 * 24 * 365)
      return diff >= anos && diff < anos + 1
    }).length,
  }))

  // Top 10 clientes por prêmio
  const topClientes = [...apolicesCorretor]
    .sort((a, b) => b.premioTotal - a.premioTotal)
    .slice(0, 10)

  const tableRows = topClientes.map(a => ({
    Segurado: a.seguradoNome,
    Produto: a.produtoNome,
    'Prêmio': fmtBRL(a.premioTotal),
    'Vigência Fim': a.vigenciaFim,
    Status: a.status,
  }))

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Minha Carteira</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>📋 Minha Carteira</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Apólices ativas, distribuição por ramo e top clientes</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <CopyLinkButton />
          <ExportButton relatorioId="minha-carteira" relatorioNome="Minha Carteira" getData={() => tableRows} />
        </div>
      </div>

      <KpiRow kpis={kpis} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <ChartCard title="Distribuição por Ramo" subtitle="Share de prêmio" height={240}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={ramosData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}
                label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {ramosData.map((_, i) => <Cell key={i} fill={CORES[i % CORES.length]} />)}
              </Pie>
              <Legend iconType="circle" iconSize={10} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Envelhecimento da Carteira" subtitle="Apólices por anos de vigência" height={240}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={envelhecimento} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="faixa" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="qtd" fill="#1E3A5F" radius={[4,4,0,0]} name="Apólices" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Top 10 clientes */}
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-default)' }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Top Clientes por Prêmio</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg-page)' }}>
              {['#', 'Segurado', 'Produto', 'Prêmio', 'Vigência Fim'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-default)' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {topClientes.map((a, i) => (
              <tr key={a.id} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-page)' }}>
                <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                </td>
                <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 500 }}>{a.seguradoNome}</td>
                <td style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-secondary)' }}>{a.produtoNome}</td>
                <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 600, color: '#10B981' }}>{fmtBRL(a.premioTotal)}</td>
                <td style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-secondary)' }}>{a.vigenciaFim}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
