import { useQuery } from '@tanstack/react-query'
import { seguradosService, type SeguidarosFiltros } from '../../services/segurados.service'

export const seguradosKeys = {
  all:      ['segurados'] as const,
  list:     (filtros?: SeguidarosFiltros) => ['segurados', 'list', filtros] as const,
  detail:   (id: string) => ['segurados', 'detail', id] as const,
  apolices: (id: string) => ['segurados', 'apolices', id] as const,
  sinistros:(id: string) => ['segurados', 'sinistros', id] as const,
  parcelas: (id: string) => ['segurados', 'parcelas', id] as const,
}

export function useSegurados(filtros?: SeguidarosFiltros) {
  return useQuery({
    queryKey: seguradosKeys.list(filtros),
    queryFn:  () => seguradosService.listSegurados(filtros),
  })
}

export function useSegurado(id: string) {
  return useQuery({
    queryKey: seguradosKeys.detail(id),
    queryFn:  () => seguradosService.getSegurado(id),
    enabled:  Boolean(id),
  })
}

export function useApolicesBySegurado(seguradoId: string) {
  return useQuery({
    queryKey: seguradosKeys.apolices(seguradoId),
    queryFn:  () => seguradosService.getApolicesBySegurado(seguradoId),
    enabled:  Boolean(seguradoId),
  })
}

export function useSinistrosBySegurado(seguradoId: string) {
  return useQuery({
    queryKey: seguradosKeys.sinistros(seguradoId),
    queryFn:  () => seguradosService.getSinistrosBySegurado(seguradoId),
    enabled:  Boolean(seguradoId),
  })
}

export function useParcelasBySegurado(seguradoId: string) {
  return useQuery({
    queryKey: seguradosKeys.parcelas(seguradoId),
    queryFn:  () => seguradosService.getParcelasBySegurado(seguradoId),
    enabled:  Boolean(seguradoId),
  })
}
