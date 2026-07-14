import React from 'react'
import { Navigate } from 'react-router-dom'
import type { Role } from '../../types/User'
import { useAuth } from '../../contexts/AuthContext'
import { ForbiddenPage } from '../../pages/errors/Forbidden'

interface RequireRoleProps {
  roles: readonly Role[]
  children: React.ReactNode
  redirectOnFail?: boolean
}

export function RequireRole({ roles, children, redirectOnFail = false }: RequireRoleProps) {
  const { hasRole, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!hasRole(...roles)) {
    if (redirectOnFail) {
      return <Navigate to="/dashboard" replace />
    }
    return <ForbiddenPage requiredRoles={roles} />
  }

  return <>{children}</>
}
