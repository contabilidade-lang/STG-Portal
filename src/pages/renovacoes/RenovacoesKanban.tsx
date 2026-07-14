import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import {
  rodarMonitor,
  listAllRenovacoes,
  criarPreCotacao,
  enviarLembrete,
  registrarPerdida,
} from '../../services/renovacoes.service'
import type { Renovacao, EstagioRenovacao } from '../../types/Renovacao'
import { ESTAGIO_LABELS, ESTAGIO_COLORS } from '../../types/Renovacao'
import { useToast } from '../../components/ToastProvider'
import { fmtBRL } from '../../utils/format'

// ─── Colunas ordenadas ────────────────────────────────────────────────────────
const COLUNAS: EstagioRenovacao[] = [
  'monitoramento',
  'lembrete',
  'pre_cotacao',
  'em_negociacao',
  'urgente',
  'vencida_sem_renovar',
  'renovada',
]

const COL_ICONS: Record<EstagioRenovacao, string> = {
  monitoramento:       '📊',
  lembrete:            '📢',
  pre_cotacao:         '📄',
  em_negociacao:       '🤝',
  urgente:             '🚨',
  vencida_sem_renovar: '⏰',
  renovada:            '✅',
  perdida:             '❌',
}

// ─── Mapa de fundo por estágio ────────────────────────────────────────────────
const COL_BG: Record<EstagioRenovacao, string> = {
  monitoramento:       'bg-gray-50',
  lembrete:            'bg-blue-50',
  pre_cotacao:         'bg-purple-50',
  em_negociacao:       'bg-amber-50',
  urgente:             'bg-red-50',
  vencida_sem_renovar: 'bg-gray-100',
  renovada:            'bg-green-50',
  perdida:             'bg-gray-50',
}

// ─── Card de renovação ────────────────────────────────────────────────────────
function RenovacaoCard({
  ren,
  onAction,
}: {
  ren: Renovacao
  onAction: (renovacaoId: string, acao: string) => void
}) {
  const [perdendoModal, setPerdendoModal] = useState(false)
  const [motivo, setMotivo] = useState('')

  const diasLabel =
    ren.diasAteVencimento < 0
      ? `${Math.abs(ren.diasAteVencimento)}d vencida`
      : ren.diasAteVencimento === 0
      ? 'Vence hoje'
      : `${ren.diasAteVencimento}d`

  const diasColor =
    ren.diasAteVencimento < 0 ? 'bg-gray-200 text-gray-700'
    : ren.diasAteVencimento <= 15 ? 'bg-red-100 text-red-700'
    : ren.diasAteVencimento <= 30 ? 'bg-amber-100 text-amber-700'
    : 'bg-blue-100 text-blue-700'

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm hover:shadow-md transition-shadow">
      {/* Cabeçalho */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <p className="text-xs font-mono text-gray-400">{ren.apoliceNumero}</p>
          <p className="text-sm font-semibold text-gray-800 truncate">{ren.seguradoNome}</p>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${diasColor}`}>
          {diasLabel}
        </span>
      </div>

      {/* Info */}
      <p className="text-xs text-gray-500 mb-1">{ren.produtoNome}</p>
      <p className="text-sm font-bold text-gray-700 mb-3">{fmtBRL(ren.premioAtual)}</p>

      {/* Ações por estágio */}
      <div className="flex flex-col gap-1.5">
        {ren.estagio === 'monitoramento' && (
          <button
            onClick={() => onAction(ren.id, 'ver_apolice')}
            className="w-full text-xs py-1.5 px-3 rounded border border-gray-300 hover:bg-gray-50 text-gray-700 text-center"
          >
            Ver apólice
          </button>
        )}

        {ren.estagio === 'lembrete' && (
          <button
            onClick={() => onAction(ren.id, 'lembrete')}
            className="w-full text-xs py-1.5 px-3 rounded bg-blue-600 hover:bg-blue-700 text-white text-center"
          >
            📢 Enviar comunicação
          </button>
        )}

        {ren.estagio === 'pre_cotacao' && (
          <button
            onClick={() => onAction(ren.id, 'pre_cotacao')}
            className="w-full text-xs py-1.5 px-3 rounded bg-purple-600 hover:bg-purple-700 text-white text-center"
          >
            📄 Gerar pré-cotação
          </button>
        )}

        {(ren.estagio === 'em_negociacao' || ren.estagio === 'urgente') && (
          <>
            {ren.novaCotacaoId && (
              <button
                onClick={() => onAction(ren.id, 'ir_cotacao')}
                className="w-full text-xs py-1.5 px-3 rounded bg-[var(--stg-navy)] hover:opacity-90 text-white text-center"
              >
                🔗 Ir para cotação
              </button>
            )}
            {!perdendoModal ? (
              <button
                onClick={() => setPerdendoModal(true)}
                className="w-full text-xs py-1.5 px-3 rounded border border-red-300 hover:bg-red-50 text-red-600 text-center"
              >
                Marcar como perdida
              </button>
            ) : (
              <div className="space-y-1">
                <input
                  value={motivo}
                  onChange={e => setMotivo(e.target.value)}
                  placeholder="Motivo da perda..."
                  className="w-full text-xs border border-gray-300 rounded px-2 py-1"
                />
                <div className="flex gap-1">
                  <button
                    onClick={() => { onAction(ren.id, `perdida:${motivo}`); setPerdendoModal(false) }}
                    disabled={!motivo.trim()}
                    className="flex-1 text-xs py-1 rounded bg-red-600 text-white disabled:opacity-40"
                  >
                    Confirmar
                  </button>
                  <button
                    onClick={() => setPerdendoModal(false)}
                    className="flex-1 text-xs py-1 rounded border border-gray-300 text-gray-600"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {ren.estagio === 'renovada' && ren.novaApoliceId && (
          <button
            onClick={() => onAction(ren.id, 'ver_nova_apolice')}
            className="w-full text-xs py-1.5 px-3 rounded border border-green-300 hover:bg-green-50 text-green-700 text-center"
          >
            ✅ Ver nova apólice
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Página principal ──────────────────────────────────────────────────────────
export default function RenovacoesKanban() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const isCorretor = user?.role === 'corretor'
  const [renovacoes, setRenovacoes] = useState<Renovacao[]>([])
  const [filtroProduto, setFiltroProduto] = useState('')
  const [somenteMinhas, setSomenteMinhas] = useState(isCorretor)
  const [loading, setLoading] = useState(false)

  // Carrega renovações após rodar monitor
  useEffect(() => {
    rodarMonitor()
    const corretorId = somenteMinhas ? user?.id : undefined
    setRenovacoes(listAllRenovacoes(corretorId))
  }, [somenteMinhas, user?.id])

  // Filtra
  const renFiltradas = renovacoes.filter(r => {
    if (filtroProduto && r.produtoId !== filtroProduto) return false
    return true
  })

  // Agrupa por estágio
  const porEstagio = (estagio: EstagioRenovacao) =>
    renFiltradas.filter(r => r.estagio === estagio)

  async function handleAction(renovacaoId: string, acao: string) {
    setLoading(true)
    try {
      if (acao === 'ver_apolice') {
        const ren = renovacoes.find(r => r.id === renovacaoId)
        if (ren) navigate(`/apolices/${ren.apoliceOriginalId}`)
      } else if (acao === 'ir_cotacao') {
        const ren = renovacoes.find(r => r.id === renovacaoId)
        if (ren?.novaCotacaoId) navigate(`/cotacoes/${ren.novaCotacaoId}`)
      } else if (acao === 'ver_nova_apolice') {
        const ren = renovacoes.find(r => r.id === renovacaoId)
        if (ren?.novaApoliceId) navigate(`/apolices/${ren.novaApoliceId}`)
      } else if (acao === 'lembrete') {
        await enviarLembrete(renovacaoId)
        toast.success('Lembrete enviado ao cliente')
        setRenovacoes(listAllRenovacoes(somenteMinhas ? user?.id : undefined))
      } else if (acao === 'pre_cotacao') {
        await criarPreCotacao(renovacaoId)
        toast.success('Pré-cotação gerada — renovação movida para Negociação')
        setRenovacoes(listAllRenovacoes(somenteMinhas ? user?.id : undefined))
      } else if (acao.startsWith('perdida:')) {
        const motivo = acao.slice(8)
        await registrarPerdida(renovacaoId, motivo)
        toast.error('Renovação marcada como perdida')
        setRenovacoes(listAllRenovacoes(somenteMinhas ? user?.id : undefined))
      }
    } catch (err) {
      toast.error('Erro ao executar ação')
    } finally {
      setLoading(false)
    }
  }

  // Produtos únicos para filtro
  const produtos = [...new Set(renovacoes.map(r => ({ id: r.produtoId, nome: r.produtoNome })))
    .values()].reduce<{ id: string; nome: string }[]>((acc, cur) => {
      if (!acc.find(p => p.id === cur.id)) acc.push(cur)
      return acc
    }, [])

  return (
    <div className="space-y-4 min-h-screen" style={{ background: 'var(--bg-page)' }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--stg-navy)]">Régua de Renovação</h1>
          <p className="text-sm text-gray-500 mt-0.5">{renFiltradas.length} renovações</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Filtro produto */}
          <select
            value={filtroProduto}
            onChange={e => setFiltroProduto(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white"
          >
            <option value="">Todos os produtos</option>
            {produtos.map(p => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>

          {/* Só minhas (para backoffice) */}
          {!isCorretor && (
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={somenteMinhas}
                onChange={e => setSomenteMinhas(e.target.checked)}
                className="rounded"
              />
              Só minhas
            </label>
          )}
        </div>
      </div>

      {/* Kanban */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-3" style={{ minWidth: `${COLUNAS.length * 220}px` }}>
          {COLUNAS.map(estagio => {
            const items = porEstagio(estagio)
            const cor = ESTAGIO_COLORS[estagio]
            return (
              <div
                key={estagio}
                className={`flex-shrink-0 w-52 rounded-xl ${COL_BG[estagio]} border border-gray-200`}
                style={{ minHeight: '400px' }}
              >
                {/* Cabeçalho da coluna */}
                <div className="p-3 border-b border-gray-200 sticky top-0 bg-inherit rounded-t-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span>{COL_ICONS[estagio]}</span>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: cor }}
                      >
                        {ESTAGIO_LABELS[estagio]}
                      </span>
                    </div>
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ background: cor }}
                    >
                      {items.length}
                    </span>
                  </div>
                </div>

                {/* Cards */}
                <div className="p-2 space-y-2 max-h-screen overflow-y-auto">
                  {items.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-6">Nenhuma</p>
                  ) : (
                    items.map(ren => (
                      <RenovacaoCard
                        key={ren.id}
                        ren={ren}
                        onAction={handleAction}
                      />
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
