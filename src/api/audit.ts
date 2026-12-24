import { useServerList } from './resource'
import type { Filters } from './resource'

export interface AuditLog {
  id: number
  user_id: number
  username: string
  action: 'CREATE' | 'UPDATE' | 'DELETE'
  entity_type: string
  entity_id: number | null
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  timestamp: string
  ip_address: string | null
}

export const useAuditLogs = (page: number, pageSize: number, filters: Filters) =>
  useServerList<AuditLog>('/audit-logs', page, pageSize, filters)
