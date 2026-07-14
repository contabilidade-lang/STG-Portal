import React from 'react'
import { Navigate } from 'react-router-dom'
import type { Permission } from '../../types/User'
import { useAuth } from '../../contexts/AuthContext'
import { ForbiddenPage } from '../../pages/errors/Forbidden'

interface RequirePermissionProps {
  perm: Permission
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function RequirePermission({ perm, children, fallback }: RequirePermissionProps) {
  const { can, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!can(perm)) {
    if (fallback !== undefined) {
      return <>{fallback}</>
    }
    return <ForbiddenPage requiredPerm={perm} />
  }

  return <>{children}</>
}
