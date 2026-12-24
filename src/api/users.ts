import { apiClient } from './client'
import { createResource, useServerChange } from './resource'

export type UserRole = 'super_admin' | 'admin' | 'editor'

export const ROLE_NAMES: Record<UserRole, string> = {
  editor: 'Editor',
  admin: 'Admin',
  super_admin: 'Super Admin',
}

export interface User {
  id: number
  username: string
  email: string
  role: UserRole
  mfa_enabled: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface UserValues {
  username?: string
  email: string
  role: UserRole
  password?: string
}

export const users = createResource<User, UserValues>('/users')

export type UserStep = 'activate' | 'deactivate' | 'mfa/reset'

export const useUserStep = () =>
  useServerChange(({ id, step }: { id: number; step: UserStep }) => apiClient.put<User>(`/users/${id}/${step}`))
