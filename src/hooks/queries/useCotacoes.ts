import { useQuery } from '@tanstack/react-query'
import { cotacoesService, type CotacoesFiltros } from '../../services/cotacoes.service'

export const cotacoesKeys = {
  all:    ['cotacoes'] as const,
  list:   (filtros?: CotacoesFiltros) => ['cotacoes', 'list', filtros] as const,
  detail: (id: string) => ['cotacoes', 'detail', id] as const,
}

export function useCotacoes(filtros?: CotacoesFiltros) {
  return useQuery({
    queryKey: cotacoesKeys.list(filtros),
    queryFn:  () => cotacoesService.listCotacoes(filtros),
  })
}

export function useCotacao(id: string) {
  return useQuery({
    queryKey: cotacoesKeys.detail(id),
    queryFn:  () => cotacoesService.getCotacao(id),
    enabled:  Boolean(id),
  })
}
