import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { AuthCard } from '@/components/admin/AuthCard'
import { CodeInput } from '@/components/admin/CodeInput'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { errorText } from '@/lib/server'

/** Second step of signing in, for people who switched on two-step login. */
export function MFAVerifyPage() {
  const [code, setCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const navigate = useNavigate()
  const location = useLocation()
  const { user, waitsForCode, loginWithCode } = useAuth()

  if (user) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/admin'} replace />
  if (!waitsForCode) return <Navigate to="/login" replace />

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return
    setError('')
    setIsLoading(true)
    try {
      await loginWithCode(code)
    } catch (err) {
      setError(errorText(err))
      setCode('')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthCard title="Enter Your Code" description="Open your authenticator app and type the 6 digits for JSecurity." error={error}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <CodeInput value={code} onChange={setCode} disabled={isLoading} autoFocus />
        <Button
          type="submit"
          disabled={isLoading || code.length !== 6}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          size="lg"
        >
          {isLoading && <Loader2 className="animate-spin" />}
          {isLoading ? 'Checking...' : 'Sign In'}
        </Button>
      </form>
      <p className="text-xs text-slate-400">Lost your phone? A super admin can switch off your two-step login.</p>
      <Button
        variant="ghost"
        onClick={() => navigate('/login', { state: location.state })}
        disabled={isLoading}
        className="w-full text-slate-400 hover:text-white"
      >
        Back to Login
      </Button>
    </AuthCard>
  )
}
