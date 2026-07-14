import { useQuery } from '@tanstack/react-query'
import { usuariosService } from '../../services/usuarios.service'
import type { UsuariosFiltros } from '../../services/usuarios.service'

// ─── Hooks de Usuários ────────────────────────────────────────────────────────

/**
 * Lista usuários com filtros opcionais (role, corretoraId, search).
 */
export function useUsuarios(filtros?: UsuariosFiltros) {
  return useQuery({
    queryKey: ['usuarios', filtros],
    queryFn: () => usuariosService.listUsuarios(filtros),
  })
}

/**
 * Busca um usuário específico pelo ID.
 * O hook só dispara quando `id` é uma string não-vazia.
 */
export function useUsuario(id: string | undefined) {
  return useQuery({
    queryKey: ['usuario', id],
    queryFn: () => usuariosService.getUsuario(id!),
    enabled: !!id,
  })
}
