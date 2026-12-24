import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { authAPI } from '@/api/auth'
import { tokens, whenSessionEnds } from '@/api/client'
import type { Tokens } from '@/api/client'
import type { User, UserRole } from '@/api/users'
import { AuthContext } from '@/hooks/useAuth'
import type { AuthContextType } from '@/hooks/useAuth'

const RANK: Record<UserRole, number> = { editor: 1, admin: 2, super_admin: 3 }

/** Knows who is signed in. The name and the role always come from the server, only the two tokens are kept here. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthContextType['status']>('loading')
  const [notice, setNotice] = useState('')
  const [mfaToken, setMfaToken] = useState('')

  const leave = useCallback(
    (reason: string) => {
      setUser(null)
      setStatus('ready')
      setNotice(reason)
      queryClient.clear()
    },
    [queryClient],
  )

  const reload = useCallback(async () => {
    if (!tokens.access()) {
      setStatus('ready')
      return
    }
    try {
      setUser(await authAPI.me())
      setStatus('ready')
    } catch {
      // When the server refused, whenSessionEnds has done the rest. Without an answer the tokens stay.
      if (tokens.access()) setStatus('unreachable')
    }
  }, [])

  useEffect(() => {
    whenSessionEnds(() => leave('Your session has ended. Please sign in again.'))
    // Signing out in one tab signs out in all of them.
    const otherTab = (event: StorageEvent) => {
      if (event.key !== null && event.key !== 'accessToken') return
      if (tokens.access()) void reload()
      else leave('')
    }
    window.addEventListener('storage', otherTab)
    void reload()
    return () => window.removeEventListener('storage', otherTab)
  }, [leave, reload])

  const value = useMemo<AuthContextType>(() => {
    const enter = async (given: Tokens) => {
      tokens.save(given)
      setMfaToken('')
      setNotice('')
      queryClient.clear()
      try {
        setUser(await authAPI.me())
        setStatus('ready')
      } catch (error) {
        tokens.clear()
        throw error
      }
    }
    return {
      user,
      status,
      notice,
      waitsForCode: mfaToken !== '',
      login: async (username, password) => {
        const answer = await authAPI.login(username, password)
        if (answer.mfa_required) {
          setMfaToken(answer.mfa_token)
          return 'code'
        }
        await enter(answer as Tokens)
        return 'done'
      },
      loginWithCode: async (code) => enter(await authAPI.loginWithCode(mfaToken, code)),
      loginToDemo: async (role) => enter(await authAPI.loginToDemo(role)),
      logout: async () => {
        const refreshToken = tokens.refresh()
        tokens.clear()
        leave('')
        // The server withdraws the tokens. If it cannot be reached, they end by themselves.
        await authAPI.logout(refreshToken).catch(() => {})
      },
      setUser,
      reload,
      hasRole: (role) => user !== null && RANK[user.role] >= RANK[role],
    }
  }, [user, status, notice, mfaToken, queryClient, leave, reload])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
