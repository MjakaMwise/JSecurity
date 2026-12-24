import { askServer } from '@/lib/server'
import { apiClient } from './client'
import type { Tokens } from './client'
import type { User, UserRole } from './users'

/** Either two tokens, or a token that is only good for sending the code of the authenticator app. */
export type LoginAnswer = ({ mfa_required: false } & Tokens) | { mfa_required: true; mfa_token: string }

export const authAPI = {
  login: (username: string, password: string) =>
    askServer<LoginAnswer>('/auth/login', { method: 'POST', body: { username, password } }),
  loginWithCode: (mfa_token: string, code: string) =>
    askServer<Tokens>('/auth/mfa/login', { method: 'POST', body: { mfa_token, code } }),
  loginToDemo: (role: UserRole) => askServer<Tokens>('/auth/demo', { method: 'POST', body: { role } }),
  logout: (refresh_token: string) => askServer<null>('/auth/logout', { method: 'POST', body: { refresh_token }, timeout: 5000 }),

  me: () => apiClient.get<User>('/auth/me'),
  changePassword: (current_password: string, new_password: string) =>
    apiClient.post<null>('/auth/password', { current_password, new_password }),
  setupMFA: (password: string) => apiClient.post<{ secret: string; qr_code: string }>('/auth/mfa/setup', { password }),
  enableMFA: (code: string) => apiClient.post<User>('/auth/mfa/enable', { code }),
  disableMFA: (password: string, code: string) => apiClient.post<User>('/auth/mfa/disable', { password, code }),
}
