import { apiClient } from './client'
import { useServerChange, useServerList } from './resource'
import type { Filters } from './resource'

/** What a visitor wrote in the contact form. */
export interface ContactMessage {
  id: number
  name: string
  email: string
  phone: string
  company: string
  message: string
  handled: boolean
  created_at: string
}

export const useMessages = (page: number, pageSize: number, filters: Filters) =>
  useServerList<ContactMessage>('/messages', page, pageSize, filters)

export const useMarkMessage = () =>
  useServerChange(({ id, handled }: { id: number; handled: boolean }) => apiClient.put(`/messages/${id}`, { handled }))

export const useDeleteMessage = () => useServerChange((id: number) => apiClient.delete(`/messages/${id}`))
