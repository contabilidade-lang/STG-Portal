import { useQuery } from '@tanstack/react-query'
import { comissoesService, type ComissoesFiltros } from '../../services/comissoes.service'

export const comissoesKeys = {
  all:   ['comissoes'] as const,
  list:  (filtros?: ComissoesFiltros) => ['comissoes', 'list', filtros] as const,
  total: (corretorId: string) => ['comissoes', 'total', corretorId] as const,
}

export function useComissoes(filtros?: ComissoesFiltros) {
  return useQuery({
    queryKey: comissoesKeys.list(filtros),
    queryFn:  () => comissoesService.listComissoes(filtros),
  })
}

export function useTotalComissoes(corretorId: string) {
  return useQuery({
    queryKey: comissoesKeys.total(corretorId),
    queryFn:  () => comissoesService.getTotalComissoes(corretorId),
    enabled:  Boolean(corretorId),
  })
}
