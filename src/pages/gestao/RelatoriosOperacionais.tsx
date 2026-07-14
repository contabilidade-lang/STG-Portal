import React, { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useApolices } from '../../hooks/queries/useApolices'
import { useCotacoes } from '../../hooks/queries/useCotacoes'
import { useSinistros } from '../../hooks/queries/useSinistros'
import { MOCK_USERS } from '../../mocks/users.mock'
import { MOCK_APOLICES, MOCK_SINISTROS } from '../../mocks'
import { useToast } from '../../components/ToastProvider'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtBRL(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(v)
}

function fmtBRLK(v: number) {
  if (v >= 1_000_000) return `R$ ${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000)     return `R$ ${(v / 1_000).toFixed(0)}k`
  return fmtBRL(v)
}

type Periodo = '30d' | '90d' | '6m' | '12m'

const PERIODO_LABELS: Record<Periodo, string> = {
  '30d': 'Últimos 30 dias',
  '90d': 'Últimos 90 dias',
  '6m':  'Últimos 6 meses',
  '12m': 'Últimos 12 meses',
}

// Gera dados de produção mensal (mock)
function producaoMensal() {
  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun']
  const valores = [380_000, 425_000, 310_000, 490_000, 450_000, 520_000]
  return meses.map((mes, i) => ({ mes, premio: valores[i] }))
}

// Distribuição por ramo (agrupa mock)
function distribuicaoPorRamo() {
  const map: Record<string, number> = {}
  MOCK_APOLICES.forEach(a => {
    const ramo = a.produtoNome?.split('—')[0]?.trim() ?? 'Outros'
    map[ramo] = (map[ramo] ?? 0) + (a.premioTotal ?? 0)
  })
  return Object.entries(map).map(([name, value]) => ({ name, value }))
}

const RAMO_COLORS = ['#1e3a5f', '#10b981', '#d97706', '#8b5cf6', '#ef4444', '#3b82f6']

// Top 5 corretores
function top5Corretores() {
  const map: Record<string, number> = {}
  MOCK_APOLICES
    .filter(a => a.status === 'ativa')
    .forEach(a => {
      const u = MOCK_USERS.find(u => u.id === a.corretorId)
      const nome = u?.name ?? a.corretorId ?? 'Desconhecido'
      map[nome] = (map[nome] ?? 0) + (a.premioTotal ?? 0)
    })
  return Object.entries(map)
    .map(([nome, premio]) => ({ nome, premio }))
    .sort((a, b) => b.premio - a.premio)
    .slice(0, 5)
}

// Top 5 sinistros por reserva
function top5Sinistros() {
  return [...MOCK_SINISTROS]
    .filter(s => ['aviso', 'regulacao', 'aprovado'].includes(s.status))
    .sort((a, b) => (b.valorReserva ?? 0) - (a.valorReserva ?? 0))
    .slice(0, 5)
}

// Apólices vencendo em 30 dias
function apolicasVencendo30d() {
  const today = new Date()
  const d30   = new Date(today.getTime() + 30 * 86_400_000)
  return MOCK_APOLICES.filter(a => {
    if (!a.vigenciaFim || a.status !== 'ativa') return false
    const vf = new Date(a.vigenciaFim)
    return vf >= today && vf <= d30
  }).length
}

// ─── Componente ───────────────────────────────────────────────────────────────

export default function RelatoriosOperacionais() {
  const toast = useToast()
  const [periodo, setPeriodo] = useState<Periodo>('6m')

  const { data: cotacoesSubscricao = [] } = useCotacoes({ status: 'em_subscricao' })
  const { data: apolices = [] }            = useApolices()
  const { data: sinistros = [] }           = useSinistros()

  const qtySubs    = cotacoesSubscricao.length
  const qtySin     = sinistros.filter(s => ['aviso', 'regulacao', 'aprovado'].includes(s.status)).length
  const qtyVencendo = apolicasVencendo30d()
  const totalPago   = sinistros.reduce((s, x) => s + (x.valorPago ?? 0), 0)
  const totalPremio = apolices.filter(a => a.status === 'ativa').reduce((s, a) => s + (a.premioTotal ?? 0), 0)
  const sinistralidade = totalPremio > 0 ? (totalPago / totalPremio * 100).toFixed(1) : '0.0'

  const barData   = producaoMensal()
  const pieData   = distribuicaoPorRamo()
  const top5Cor   = top5Corretores()
  const top5Sin   = top5Sinistros()

  function handleExport() {
    console.log('exportando relatório', periodo)
    toast.success('Exportação simulada! (arquivo não gerado neste demo)')
  }

  return (
    <div className="page">
      <Topbar
        crumbs={[
          { label: 'Gestão', to: '/gestao/relatorios' },
          { label: 'Relatórios Operacionais' },
        ]}
        actions={
          <button className="btn btn--ghost btn--sm" onClick={handleExport}>
            <Icon name="file" size={14} /> Exportar
          </button>
        }
      />

      <div className="content">
        {/* Cabeçalho + filtro de período */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h1 className="page__title" style={{ margin: 0 }}>Relatórios Operacionais</h1>
          <div style={{ display: 'flex', gap: 4 }}>
            {(Object.keys(PERIODO_LABELS) as Periodo[]).map(p => (
              <button
                key={p}
                className={`btn btn--sm ${periodo === p ? 'btn--primary' : 'btn--ghost'}`}
                onClick={() => setPeriodo(p)}
              >
                {PERIODO_LABELS[p]}
              </button>
            ))}
          </div>
        </div>

        {/* ── LINHA 1: KPIs ──────────────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
          {[
            {
              label: 'Cotações em subscrição',
              value: qtySubs,
              foot: 'aguardando análise',
              color: '#d97706',
            },
            {
              label: 'Sinistros em aberto',
              value: qtySin,
              foot: 'aviso + regulação + aprovado',
              color: '#ef4444',
            },
            {
              label: 'Apólices vencendo (30d)',
              value: qtyVencendo,
              foot: 'renovação necessária',
              color: '#8b5cf6',
            },
            {
              label: 'Sinistralidade global',
              value: `${sinistralidade}%`,
              foot: 'pago / prêmio emitido',
              color: '#1e3a5f',
            },
          ].map(k => (
            <div key={k.label} className="kpi" style={{ padding: '1rem 1.25rem' }}>
              <div className="kpi__label">{k.label}</div>
              <div className="kpi__value" style={{ fontSize: 26, color: k.color }}>{k.value}</div>
              <div className="kpi__foot">{k.foot}</div>
            </div>
          ))}
        </div>

        {/* ── LINHA 2: Gráficos ───────────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 16, marginBottom: 20 }}>

          {/* Barras: produção mensal */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: '#374151' }}>
              Produção Mensal — Prêmio Emitido
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={v => fmtBRLK(v)} tick={{ fontSize: 11 }} width={70} />
                <Tooltip formatter={(v: number) => [fmtBRL(v), 'Prêmio']} />
                <Bar dataKey="premio" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pizza: distribuição por ramo */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: '#374151' }}>
              Distribuição por Ramo
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={RAMO_COLORS[i % RAMO_COLORS.length]} />
                  ))}
                </Pie>
                <Legend
                  formatter={(value: string) => <span style={{ fontSize: 11 }}>{value}</span>}
                />
                <Tooltip formatter={(v: number) => fmtBRL(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── LINHA 3: Tabelas resumo ─────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

          {/* Top 5 corretores */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, color: '#374151' }}>
              Top 5 Corretores — Prêmio Emitido (ano)
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #f3f4f6' }}>
                  <th style={{ textAlign: 'left', padding: '6px 8px', color: '#6b7280', fontWeight: 600, fontSize: 11 }}>#</th>
                  <th style={{ textAlign: 'left', padding: '6px 8px', color: '#6b7280', fontWeight: 600, fontSize: 11 }}>Corretor</th>
                  <th style={{ textAlign: 'right', padding: '6px 8px', color: '#6b7280', fontWeight: 600, fontSize: 11 }}>Prêmio</th>
                </tr>
              </thead>
              <tbody>
                {top5Cor.map((row, i) => (
                  <tr key={row.nome} style={{ borderBottom: '1px solid #f9fafb' }}>
                    <td style={{ padding: '7px 8px', color: '#9ca3af', fontWeight: 700 }}>{i + 1}</td>
                    <td style={{ padding: '7px 8px', fontWeight: 500 }}>{row.nome}</td>
                    <td style={{ padding: '7px 8px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 700, color: '#1e3a5f' }}>
                      {fmtBRL(row.premio)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Top 5 sinistros */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, color: '#374151' }}>
              Top 5 Sinistros — Maior Reserva (abertos)
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #f3f4f6' }}>
                  <th style={{ textAlign: 'left', padding: '6px 8px', color: '#6b7280', fontWeight: 600, fontSize: 11 }}>#</th>
                  <th style={{ textAlign: 'left', padding: '6px 8px', color: '#6b7280', fontWeight: 600, fontSize: 11 }}>Sinistro</th>
                  <th style={{ textAlign: 'left', padding: '6px 8px', color: '#6b7280', fontWeight: 600, fontSize: 11 }}>Segurado</th>
                  <th style={{ textAlign: 'right', padding: '6px 8px', color: '#6b7280', fontWeight: 600, fontSize: 11 }}>Reserva</th>
                </tr>
              </thead>
              <tbody>
                {top5Sin.map((s, i) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid #f9fafb' }}>
                    <td style={{ padding: '7px 8px', color: '#9ca3af', fontWeight: 700 }}>{i + 1}</td>
                    <td style={{ padding: '7px 8px', fontWeight: 600, color: '#1e3a5f' }}>{s.numero}</td>
                    <td style={{ padding: '7px 8px', fontSize: 12, color: '#6b7280' }}>
                      {s.seguradoNome.split(' ').slice(0, 2).join(' ')}
                    </td>
                    <td style={{ padding: '7px 8px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 700, color: '#d97706' }}>
                      {fmtBRL(s.valorReserva ?? 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
