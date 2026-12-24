import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import type { UserRole } from '@/api/users'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole: UserRole
}

/** Keeps people away from screens they cannot use. The server checks every request itself. */
export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, status, hasRole, reload, logout } = useAuth()
  const { pathname } = useLocation()

  if (status === 'loading') {
    return (
      <div role="status" aria-label="Loading" className="flex items-center justify-center h-screen">
        <Skeleton className="h-12 w-12 rounded-full" />
      </div>
    )
  }

  if (status === 'unreachable' && !user) {
    return (
      <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
        <p>The server does not answer. You are still signed in. Please check your connection and try again.</p>
        <div className="flex gap-2">
          <Button onClick={reload}>Try Again</Button>
          <Button variant="outline" onClick={logout}>Sign Out</Button>
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace state={{ from: pathname }} />
  if (!hasRole(requiredRole)) return <Navigate to="/admin" replace />
  return <>{children}</>
}
