import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useMeuDia } from '../../hooks/queries/useMeuDia'
import { Spinner } from '../../components/feedback/Spinner'
import { EmptyState } from '../../components/feedback/EmptyState'
import { fmtBRL } from '../../utils/format'

// ─── Helpers visuais ──────────────────────────────────────────────────────────
function slaStatusColor(status: string) {
  if (status === 'estourado') return 'bg-red-100 text-red-700'
  if (status === 'aproximando') return 'bg-yellow-100 text-yellow-700'
  return 'bg-green-100 text-green-700'
}

function slaStatusLabel(status: string) {
  if (status === 'estourado') return 'Estourado'
  if (status === 'aproximando') return 'Aproximando'
  return 'Ok'
}

// ─── Card KPI genérico ────────────────────────────────────────────────────────
function KpiCard({
  icon,
  title,
  children,
  accent = 'navy',
}: {
  icon: string
  title: string
  children: React.ReactNode
  accent?: 'navy' | 'green' | 'amber' | 'red'
}) {
  const accentMap: Record<string, string> = {
    navy: 'border-l-4 border-[var(--stg-navy)]',
    green: 'border-l-4 border-[var(--stg-sage)]',
    amber: 'border-l-4 border-[var(--stg-amber)]',
    red: 'border-l-4 border-[var(--stg-terra)]',
  }
  return (
    <div className={`bg-white rounded-xl shadow-sm p-5 ${accentMap[accent]}`}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">{icon}</span>
        <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">{title}</h3>
      </div>
      {children}
    </div>
  )
}

// ─── Componente principal ──────────────────────────────────────────────────────
export default function DashboardCorretor() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data, isLoading } = useMeuDia(user?.id ?? '', user?.id)

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner />
      </div>
    )
  }

  const deltaSinal = data.comissaoDelta >= 0 ? '▲' : '▼'
  const deltaColor = data.comissaoDelta >= 0 ? 'text-green-600' : 'text-red-600'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--stg-navy)]">
          Meu Dia
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Olá, {user?.name?.split(' ')[0] ?? 'Corretor'} — {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">

        {/* Card 1 — Urgente */}
        <KpiCard icon="🔥" title="Urgente Hoje" accent={data.urgentesCount > 0 ? 'red' : 'green'}>
          {data.urgentesCount === 0 ? (
            <p className="text-sm text-gray-500">Nada urgente hoje 🎉</p>
          ) : (
            <div className="space-y-2">
              <p className="text-3xl font-bold text-red-600">{data.urgentesCount}</p>
              <div className="space-y-1 text-sm">
                {data.renovacoesUrgentes > 0 && (
                  <button
                    onClick={() => navigate('/renovacoes')}
                    className="flex items-center gap-1 text-red-600 hover:underline"
                  >
                    <span>🔄</span>
                    <span>{data.renovacoesUrgentes} renovação(ões) vencendo</span>
                  </button>
                )}
                {data.cotacoesComplemento > 0 && (
                  <button
                    onClick={() => navigate('/cotacoes')}
                    className="flex items-center gap-1 text-amber-600 hover:underline"
                  >
                    <span>📋</span>
                    <span>{data.cotacoesComplemento} cot. em análise</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </KpiCard>

        {/* Card 2 — Comissão */}
        <KpiCard icon="💰" title="Comissão do Mês" accent="green">
          <p className="text-3xl font-bold text-[var(--stg-navy)]">
            {fmtBRL(data.comissaoMes)}
          </p>
          <p className={`text-sm mt-1 ${deltaColor}`}>
            {deltaSinal} {Math.abs(data.comissaoDeltaPct)}% vs mês anterior
          </p>
          <div className="mt-3 flex gap-3">
            <button
              onClick={() => navigate('/financeiro/comissoes')}
              className="text-xs text-[var(--stg-navy)] hover:underline font-medium"
            >
              Ver detalhes →
            </button>
            <button
              onClick={() => navigate('/relatorios/minhas-comissoes')}
              className="text-xs text-blue-500 hover:underline font-medium"
            >
              Ver relatório completo →
            </button>
          </div>
        </KpiCard>

        {/* Card 3 — Carteira */}
        <KpiCard icon="📋" title="Minha Carteira" accent="navy">
          <p className="text-3xl font-bold text-[var(--stg-navy)]">{data.apolicesAtivas}</p>
          <p className="text-xs text-gray-500">apólices ativas</p>
          <div className="mt-2 space-y-1 text-sm text-gray-600">
            <p>Prêmio total: <strong>{fmtBRL(data.premioAnualTotal)}</strong></p>
            <p>Sinistralidade: <strong>{data.sinistralidade}%</strong></p>
          </div>
          <div className="mt-2 flex gap-3">
            <button
              onClick={() => navigate('/apolices')}
              className="text-xs text-[var(--stg-navy)] hover:underline font-medium"
            >
              Ver carteira →
            </button>
            <button
              onClick={() => navigate('/relatorios/minha-carteira')}
              className="text-xs text-blue-500 hover:underline font-medium"
            >
              Ver relatório →
            </button>
          </div>
        </KpiCard>

        {/* Card 4 — Funil */}
        <KpiCard icon="📈" title="Funil de Vendas" accent="amber">
          <div className="space-y-2">
            {[
              { label: 'Rascunhos', count: data.cotacoesRascunho, status: 'rascunho', color: 'text-gray-600' },
              { label: 'Em subscrição', count: data.cotacoesSubscricao, status: 'em_subscricao', color: 'text-blue-600' },
              { label: 'Aprovadas', count: data.cotacoesAprovadas, status: 'aprovada', color: 'text-purple-600' },
              { label: 'Emitidas/mês', count: data.cotacoesEmitidas, status: 'emitida', color: 'text-green-600' },
            ].map(item => (
              <button
                key={item.status}
                onClick={() => navigate(`/cotacoes?status=${item.status}`)}
                className="w-full flex items-center justify-between text-sm hover:bg-gray-50 rounded px-1"
              >
                <span className="text-gray-600">{item.label}</span>
                <span className={`font-bold ${item.color}`}>{item.count}</span>
              </button>
            ))}
            <button
              onClick={() => navigate('/relatorios/meu-funil')}
              className="text-xs text-blue-500 hover:underline font-medium mt-1"
            >
              Ver relatório de funil →
            </button>
          </div>
        </KpiCard>
      </div>

      {/* Colunas de ação */}
      <div className="grid grid-cols-2 gap-6">

        {/* Coluna Esquerda — SLA */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center gap-2">
              <span>🎯</span> Suas Ações Pendentes
            </h2>
            <span className="text-xs text-gray-400">{data.slaItems.length} itens</span>
          </div>

          {data.slaItems.length === 0 ? (
            <EmptyState message="Nenhum item de SLA pendente" />
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {data.slaItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.rotaDestino)}
                  className="w-full text-left p-3 rounded-lg border border-gray-100 hover:border-[var(--stg-navy)] hover:bg-blue-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{item.titulo}</p>
                      <p className="text-xs text-gray-500">{item.entidadeId}</p>
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      <span className="text-xs text-gray-400">{item.horasCorridas}h</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${slaStatusColor(item.status)}`}>
                        {slaStatusLabel(item.status)}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Coluna Direita — Notificações */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center gap-2">
              <span>🔔</span> Atividade Recente
            </h2>
            <button
              onClick={() => navigate('/notificacoes')}
              className="text-xs text-[var(--stg-navy)] hover:underline"
            >
              Ver todas
            </button>
          </div>

          {data.notifications.length === 0 ? (
            <EmptyState message="Nenhuma notificação recente" />
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {data.notifications.map(notif => (
                <div
                  key={notif.id}
                  className={`p-3 rounded-lg border ${notif.lida ? 'border-gray-100 bg-gray-50' : 'border-blue-100 bg-blue-50'}`}
                >
                  <p className="text-sm font-medium text-gray-800">{notif.titulo}</p>
                  <p className="text-xs text-gray-500">{notif.descricao}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(notif.criadaEm).toLocaleString('pt-BR', {
                      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
