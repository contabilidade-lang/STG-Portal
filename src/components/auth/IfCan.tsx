import React from 'react'
import type { Permission } from '../../types/User'
import { useAuth } from '../../contexts/AuthContext'

interface IfCanProps {
  perm: Permission
  children: React.ReactNode
  /** Conteúdo alternativo se não tiver permissão (padrão: null) */
  fallback?: React.ReactNode
}

/**
 * Renderização condicional inline por permissão.
 * NÃO protege rotas — use RequireRole/RequirePermission para isso.
 *
 * <IfCan perm="sinistro.aprovar">
 *   <Button>Aprovar</Button>
 * </IfCan>
 *
 * <IfCan perm="cotacao.criar" fallback={<span>Sem permissão</span>}>
 *   <Button>Nova cotação</Button>
 * </IfCan>
 */
export function IfCan({ perm, children, fallback = null }: IfCanProps) {
  const { can } = useAuth()
  return can(perm) ? <>{children}</> : <>{fallback}</>
}

// ─── Variante por role ────────────────────────────────────────────────────────

import type { Role } from '../../types/User'

interface IfRoleProps {
  roles: readonly Role[]
  children: React.ReactNode
  fallback?: React.ReactNode
}

/**
 * Renderização condicional inline por role.
 *
 * <IfRole roles={['backoffice', 'admin']}>
 *   <FilaSubscricao />
 * </IfRole>
 */
export function IfRole({ roles, children, fallback = null }: IfRoleProps) {
  const { hasRole } = useAuth()
  return hasRole(...roles) ? <>{children}</> : <>{fallback}</>
}
