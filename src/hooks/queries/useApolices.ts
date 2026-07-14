import { useQuery } from '@tanstack/react-query'
import { apolicesService, type ApolicesFiltros } from '../../services/apolices.service'

export const apolicesKeys = {
  all:         ['apolices'] as const,
  list:        (filtros?: ApolicesFiltros) => ['apolices', 'list', filtros] as const,
  detail:      (id: string) => ['apolices', 'detail', id] as const,
  coberturas:  (id: string) => ['apolices', 'coberturas', id] as const,
  parcelas:    (id: string) => ['apolices', 'parcelas', id] as const,
  endossos:    (id: string) => ['apolices', 'endossos', id] as const,
  sinistros:   (id: string) => ['apolices', 'sinistros', id] as const,
  timeline:    (id: string) => ['apolices', 'timeline', id] as const,
}

export function useApolices(filtros?: ApolicesFiltros) {
  return useQuery({
    queryKey: apolicesKeys.list(filtros),
    queryFn: () => apolicesService.listApolices(filtros),
  })
}

export function useApolice(id: string) {
  return useQuery({
    queryKey: apolicesKeys.detail(id),
    queryFn: () => apolicesService.getApolice(id),
    enabled: Boolean(id),
  })
}

export function useCoberturasByApolice(apoliceId: string) {
  return useQuery({
    queryKey: apolicesKeys.coberturas(apoliceId),
    queryFn: () => apolicesService.getCoberturasByApolice(apoliceId),
    enabled: Boolean(apoliceId),
  })
}

export function useParcelasByApolice(apoliceId: string) {
  return useQuery({
    queryKey: apolicesKeys.parcelas(apoliceId),
    queryFn: () => apolicesService.getParcelasByApolice(apoliceId),
    enabled: Boolean(apoliceId),
  })
}

export function useEndossosByApolice(apoliceId: string) {
  return useQuery({
    queryKey: apolicesKeys.endossos(apoliceId),
    queryFn: () => apolicesService.getEndossosByApolice(apoliceId),
    enabled: Boolean(apoliceId),
  })
}

export function useSinistrosByApolice(apoliceId: string) {
  return useQuery({
    queryKey: apolicesKeys.sinistros(apoliceId),
    queryFn: () => apolicesService.getSinistrosByApolice(apoliceId),
    enabled: Boolean(apoliceId),
  })
}

export function useTimelineByApolice(apoliceId: string) {
  return useQuery({
    queryKey: apolicesKeys.timeline(apoliceId),
    queryFn: () => apolicesService.getTimelineByApolice(apoliceId),
    enabled: Boolean(apoliceId),
  })
}
