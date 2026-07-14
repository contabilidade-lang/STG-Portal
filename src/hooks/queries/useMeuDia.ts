import { useQuery } from '@tanstack/react-query'
import { listSlaItems } from '../../services/sla.service'
import { listByEstagio } from '../../services/renovacoes.service'
import { MOCK_COTACOES } from '../../mocks/cotacoes.mock'
import { MOCK_APOLICES } from '../../mocks/apolices.mock'
import { useNotificationsStore } from '../../stores/notifications.store'
import type { SlaItem } from '../../types/Sla'
import type { AppNotification } from '../../types/Notification'

export interface MeuDiaData {
  // Card 1 — Urgente
  urgentesCount: number
  renovacoesUrgentes: number
  cotacoesComplemento: number
  sinistrosPendentes: number

  // Card 2 — Comissão
  comissaoMes: number
  comissaoMesAnterior: number
  comissaoDelta: number
  comissaoDeltaPct: number

  // Card 3 — Carteira
  apolicesAtivas: number
  premioAnualTotal: number
  sinistralidade: number

  // Card 4 — Funil
  cotacoesRascunho: number
  cotacoesSubscricao: number
  cotacoesAprovadas: number
  cotacoesEmitidas: number

  // Coluna esquerda — SLA
  slaItems: SlaItem[]

  // Coluna direita — Notificações
  notifications: AppNotification[]
}

export function useMeuDia(userId: string, corretorId?: string) {
  const notifications = useNotificationsStore(s =>
    s.notifications
      .filter(n => n.destinatarioUserId === userId)
      .sort((a, b) => new Date(b.criadaEm).getTime() - new Date(a.criadaEm).getTime())
      .slice(0, 10)
  )

  return useQuery<MeuDiaData>({
    queryKey: ['meu-dia', userId, corretorId],
    queryFn: async () => {
      const [slaAll] = await Promise.all([
        listSlaItems(),
      ])

      // Filtra SLA por responsável
      const slaItems = slaAll
        .filter(s => !corretorId || s.responsavelUserId === userId)
        .sort((a, b) => {
          const ord: Record<string, number> = { estourado: 0, aproximando: 1, ok: 2 }
          return (ord[a.status] ?? 2) - (ord[b.status] ?? 2)
        })
        .slice(0, 15)

      // Renovações urgentes do corretor
      const urgentes = listByEstagio('urgente', corretorId)
      const renovacoesUrgentes = urgentes.length

      // Cotações do corretor
      const minhasCotacoes = MOCK_COTACOES.filter(c =>
        !corretorId || c.corretorId === corretorId
      )
      const mesAtual = new Date().getMonth()
      const anoAtual = new Date().getFullYear()

      const cotacoesRascunho = minhasCotacoes.filter(c => c.status === 'rascunho').length
      const cotacoesSubscricao = minhasCotacoes.filter(c => c.status === 'em_subscricao').length
      const cotacoesAprovadas = minhasCotacoes.filter(c => c.status === 'aprovada').length
      const cotacoesEmitidas = minhasCotacoes.filter(c => {
        if (c.status !== 'emitida') return false
        const d = new Date(c.atualizadoEm)
        return d.getMonth() === mesAtual && d.getFullYear() === anoAtual
      }).length

      // Cotações em subscrição aguardando complemento (aproximação)
      const cotacoesComplemento = minhasCotacoes.filter(
        c => c.status === 'em_subscricao'
      ).length

      // Apólices ativas do corretor
      const minhasApolices = MOCK_APOLICES.filter(a =>
        (!corretorId || a.corretorId === corretorId) && a.status === 'ativa'
      )
      const apolicesAtivas = minhasApolices.length
      const premioAnualTotal = minhasApolices.reduce((s, a) => s + (a.premioTotal ?? 0), 0)

      // Sinistralidade simulada
      const sinistralidade = premioAnualTotal > 0 ? Math.round(Math.random() * 25 + 15) : 0

      // Comissão simulada (15% do prêmio emitido no mês)
      const premioMes = minhasCotacoes
        .filter(c => {
          if (c.status !== 'emitida') return false
          const d = new Date(c.atualizadoEm)
          return d.getMonth() === mesAtual && d.getFullYear() === anoAtual
        })
        .reduce((s, c) => s + (c.premioEstimado ?? 0), 0)
      const comissaoMes = Math.round(premioMes * 0.15)

      // Mês anterior — aproximação simples (70-120% do mês atual)
      const comissaoMesAnterior = Math.round(comissaoMes * (0.7 + Math.random() * 0.5))
      const comissaoDelta = comissaoMes - comissaoMesAnterior
      const comissaoDeltaPct =
        comissaoMesAnterior > 0
          ? Math.round((comissaoDelta / comissaoMesAnterior) * 100)
          : 0

      return {
        urgentesCount: renovacoesUrgentes + cotacoesComplemento,
        renovacoesUrgentes,
        cotacoesComplemento,
        sinistrosPendentes: 0,
        comissaoMes,
        comissaoMesAnterior,
        comissaoDelta,
        comissaoDeltaPct,
        apolicesAtivas,
        premioAnualTotal,
        sinistralidade,
        cotacoesRascunho,
        cotacoesSubscricao,
        cotacoesAprovadas,
        cotacoesEmitidas,
        slaItems,
        notifications,
      }
    },
    staleTime: 2 * 60_000,
  })
}
