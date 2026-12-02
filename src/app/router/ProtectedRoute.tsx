import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { Spinner } from '@/components/ui/Spinner'
import type { PermissionRule } from '@/config/permissions'
import { ROUTES } from '@/config/routes'
import { isWebRoleLoginEnabled } from '@/domain/features'
import { useSettings } from '@/features/catalog/hooks/useCatalog'
import { useAuthStore } from '@/features/auth/store/auth.store'
import type { Role } from '@/features/auth/types/auth.types'
import { usePermission } from '@/hooks/usePermission'

export interface ProtectedRouteProps {
  /** When set, only these roles may open the nested routes. */
  allowedRoles?: Role[]
  /** When set, the person's role must also hold this permission. */
  permission?: PermissionRule
}

/**
 * Route guard: needs a session, an enabled web role, and (optionally) one of the allowed roles.
 * API role and permission checks remain authoritative for business operations.
 */
export function ProtectedRoute({ allowedRoles, permission }: ProtectedRouteProps) {
  const user = useAuthStore((state) => state.user)
  const token = useAuthStore((state) => state.token)
  const location = useLocation()
  const can = usePermission()
  const needsWebRoleSetting = user !== null && user.role !== 'admin' && user.role !== 'super_admin'
  const settings = useSettings(needsWebRoleSetting)

  if (!user || !token) {
    return <Navigate to={ROUTES.login} replace state={{ from: location }} />
  }

  if (needsWebRoleSetting && (settings.isLoading || settings.isFetching)) {
    return <Spinner label="Checking web access" />
  }
  if (
    needsWebRoleSetting &&
    (settings.isError || !isWebRoleLoginEnabled(user.role, settings.data?.features))
  ) {
    return <Navigate to={ROUTES.login} replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.dashboard} replace />
  }

  const providerSetupRequired =
    (user.role === 'vendor' || user.role === 'technician') &&
    (user.approvalStatus === 'pending' || user.subscriptionActive === false)
  if (providerSetupRequired && location.pathname !== ROUTES.plans) {
    return <Navigate to={ROUTES.plans} replace />
  }

  // Wait for the role's access ids before deciding, so a person is not bounced from a page they may open.
  if (permission && !can.loaded) return null
  if (permission && !can(permission)) {
    return <Navigate to={ROUTES.dashboard} replace />
  }

  return <Outlet />
}
