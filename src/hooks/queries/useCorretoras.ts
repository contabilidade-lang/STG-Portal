import { useQuery } from '@tanstack/react-query'
import { corretorasService } from '../../services/corretoras.service'

// ─── Hooks de Corretoras ──────────────────────────────────────────────────────

/**
 * Lista todas as corretoras disponíveis.
 */
export function useCorretoras() {
  return useQuery({
    queryKey: ['corretoras'],
    queryFn: () => corretorasService.listCorretoras(),
  })
}

/**
 * Busca uma corretora específica pelo ID.
 * O hook só dispara quando `id` é uma string não-vazia.
 */
export function useCorretora(id: string | undefined) {
  return useQuery({
    queryKey: ['corretora', id],
    queryFn: () => corretorasService.getCorretora(id!),
    enabled: !!id,
  })
}
