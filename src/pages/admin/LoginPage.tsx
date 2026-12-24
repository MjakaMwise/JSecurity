import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { ROLE_NAMES } from '@/api/users'
import type { UserRole } from '@/api/users'
import { AuthCard } from '@/components/admin/AuthCard'
import { authInput } from '@/components/admin/styles'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/useAuth'
import { errorText, isDemo } from '@/lib/server'

export function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const navigate = useNavigate()
  const location = useLocation()
  const { user, notice, login, loginToDemo } = useAuth()
  const target = (location.state as { from?: string } | null)?.from ?? '/admin'

  if (user) return <Navigate to={target} replace />

  const enter = async (signIn: () => Promise<'done' | 'code' | void>) => {
    if (isLoading) return
    setError('')
    setIsLoading(true)
    try {
      if ((await signIn()) === 'code') navigate('/mfa-verify', { state: location.state })
    } catch (err) {
      setError(errorText(err))
      setPassword('')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthCard title="JSecurity Admin" description="Content Management System" error={error || notice}>
      {isDemo() ? (
        <div className="space-y-3">
          <p className="text-sm text-slate-300">
            Demo with sample data. Nothing is saved, and a reload brings the samples back.
          </p>
          {(Object.keys(ROLE_NAMES) as UserRole[]).map((role) => (
            <Button
              key={role}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              disabled={isLoading}
              onClick={() => enter(() => loginToDemo(role))}
            >
              Look around as {ROLE_NAMES[role]}
            </Button>
          ))}
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void enter(() => login(username, password))
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="username" className="text-slate-300">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              className={authInput}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-slate-300">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              className={authInput}
              autoComplete="current-password"
              required
            />
          </div>
          <Button
            type="submit"
            disabled={isLoading || !username || !password}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            size="lg"
          >
            {isLoading && <Loader2 className="animate-spin" />}
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
          <p className="text-xs text-slate-400">Forgot your password? A super admin can give you a new one.</p>
        </form>
      )}
      <Link to="/" className="block text-center text-sm text-slate-400 hover:text-white">
        Back to the website
      </Link>
    </AuthCard>
  )
}
