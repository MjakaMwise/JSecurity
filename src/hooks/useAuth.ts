import { createContext, useContext } from 'react'
import type { User, UserRole } from '@/api/users'

export interface AuthContextType {
  user: User | null
  /** "unreachable": somebody is signed in here, but the server does not answer. */
  status: 'loading' | 'ready' | 'unreachable'
  /** Why the person has to sign in again. */
  notice: string
  /** Answers "code" when the person also needs a code from the authenticator app. */
  login: (username: string, password: string) => Promise<'done' | 'code'>
  loginWithCode: (code: string) => Promise<void>
  waitsForCode: boolean
  loginToDemo: (role: UserRole) => Promise<void>
  logout: () => Promise<void>
  setUser: (user: User) => void
  reload: () => Promise<void>
  /** An admin may do everything an editor may, and a super admin everything an admin may. */
  hasRole: (role: UserRole) => boolean
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
