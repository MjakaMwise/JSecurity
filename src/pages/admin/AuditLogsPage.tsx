import { useAuditLogs } from '@/api/audit'
import type { AuditLog } from '@/api/audit'
import { AdminList } from '@/components/admin/AdminList'
import { FilterSelect } from '@/components/admin/FilterSelect'
import { useListState } from '@/components/admin/useListState'
import { Badge } from '@/components/ui/badge'
import { formatTime } from '@/lib/dates'

const PAGE_SIZE = 20

const ACTIONS: Record<AuditLog['action'], { label: string; color: string }> = {
  CREATE: { label: 'Added', color: 'bg-green-700 hover:bg-green-700' },
  UPDATE: { label: 'Changed', color: 'bg-blue-600 hover:bg-blue-600' },
  DELETE: { label: 'Deleted', color: 'bg-red-600 hover:bg-red-600' },
}

const ENTITIES: Record<string, string> = {
  blog: 'Post',
  review: 'Review',
  team: 'Person',
  service: 'Service',
  message: 'Message',
  user: 'User',
}

const toText = (value: unknown): string => {
  if (value === null || value === undefined || value === '') return 'empty'
  if (typeof value === 'boolean') return value ? 'yes' : 'no'
  const text = Array.isArray(value) ? value.join(', ') : typeof value === 'object' ? JSON.stringify(value) : String(value)
  return text.length > 80 ? `${text.slice(0, 80)}…` : text
}

/** For example "title: Old name → New name". */
const describe = ({ action, old_values, new_values }: AuditLog): string[] =>
  Object.entries((action === 'DELETE' ? old_values : new_values) ?? {}).map(([name, value]) => {
    const before = action === 'UPDATE' && old_values && name in old_values ? `${toText(old_values[name])} → ` : ''
    return `${name.replace(/_/g, ' ')}: ${before}${toText(value)}`
  })

export function AuditLogsPage() {
  const state = useListState({ action: '', entity_type: '' })
  const query = useAuditLogs(state.page, PAGE_SIZE, { search: state.search, ...state.filters })

  return (
    <AdminList
      title="Audit Logs"
      description="Who changed what, and when"
      noun="entries"
      searchLabel="Search username or number"
      state={state}
      query={query}
      pageSize={PAGE_SIZE}
      filters={
        <>
          <FilterSelect
            label="Action"
            all="All actions"
            value={state.filters.action}
            options={Object.entries(ACTIONS).map(([value, { label }]) => ({ value, label }))}
            onChange={(value) => state.setFilter('action', value)}
          />
          <FilterSelect
            label="Kind of entry"
            all="All kinds"
            value={state.filters.entity_type}
            options={Object.entries(ENTITIES).map(([value, label]) => ({ value, label }))}
            onChange={(value) => state.setFilter('entity_type', value)}
          />
        </>
      }
      columns={[
        { title: 'Time', cell: (log) => formatTime(log.timestamp), className: 'whitespace-nowrap align-top' },
        { title: 'User', cell: (log) => log.username, className: 'align-top' },
        {
          title: 'Action',
          className: 'align-top',
          cell: (log) => <Badge className={`${ACTIONS[log.action].color} text-white`}>{ACTIONS[log.action].label}</Badge>,
        },
        {
          title: 'Entry',
          className: 'whitespace-nowrap align-top',
          cell: (log) => `${ENTITIES[log.entity_type] ?? log.entity_type}${log.entity_id === null ? '' : ` ${log.entity_id}`}`,
        },
        {
          title: 'Changes',
          className: 'max-w-md break-words align-top',
          cell: (log) => {
            const lines = describe(log)
            return lines.length > 0 ? lines.map((line) => <div key={line}>{line}</div>) : '-'
          },
        },
        { title: 'IP address', cell: (log) => log.ip_address ?? '-', className: 'align-top' },
      ]}
    />
  )
}
