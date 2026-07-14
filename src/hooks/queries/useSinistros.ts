import { useQuery } from '@tanstack/react-query'
import { sinistrosService, type SinistrosFiltros } from '../../services/sinistros.service'

export const sinistrosKeys = {
  all:       ['sinistros'] as const,
  list:      (filtros?: SinistrosFiltros) => ['sinistros', 'list', filtros] as const,
  detail:    (id: string) => ['sinistros', 'detail', id] as const,
  documentos:(id: string) => ['sinistros', 'documentos', id] as const,
  eventos:   (id: string) => ['sinistros', 'eventos', id] as const,
}

export function useSinistros(filtros?: SinistrosFiltros) {
  return useQuery({
    queryKey: sinistrosKeys.list(filtros),
    queryFn:  () => sinistrosService.listSinistros(filtros),
  })
}

export function useSinistro(id: string) {
  return useQuery({
    queryKey: sinistrosKeys.detail(id),
    queryFn:  () => sinistrosService.getSinistro(id),
    enabled:  Boolean(id),
  })
}

export function useDocumentosBySinistro(sinistroId: string) {
  return useQuery({
    queryKey: sinistrosKeys.documentos(sinistroId),
    queryFn:  () => sinistrosService.getDocumentosBySinistro(sinistroId),
    enabled:  Boolean(sinistroId),
  })
}

export function useEventosBySinistro(sinistroId: string) {
  return useQuery({
    queryKey: sinistrosKeys.eventos(sinistroId),
    queryFn:  () => sinistrosService.getEventosBySinistro(sinistroId),
    enabled:  Boolean(sinistroId),
  })
}
