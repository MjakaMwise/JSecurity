import { useEffect } from 'react'
import type { ReactNode } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import type { Page } from '@/api/resource'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { errorText } from '@/lib/server'
import type { ListState } from './useListState'

export interface Column<T> {
  title: string
  cell: (row: T) => ReactNode
  className?: string
}

interface AdminListProps<T> {
  title: string
  description: string
  /** Button at the top right. */
  action?: ReactNode
  /** Something people should know before they change this list. */
  notice?: ReactNode
  /** What the list holds, for example "posts". */
  noun: string
  searchLabel: string
  filters?: ReactNode
  state: ListState
  query: UseQueryResult<Page<T>>
  pageSize: number
  columns: Column<T>[]
  actions?: (row: T) => ReactNode
}

/** Search, filters, table and pages. On a phone every row becomes a card. */
export function AdminList<T extends { id: number }>({
  title,
  description,
  action,
  notice,
  noun,
  searchLabel,
  filters,
  state,
  query,
  pageSize,
  columns,
  actions,
}: AdminListProps<T>) {
  const { page, setPage } = state
  const { data, error, isPending, isFetching, isPlaceholderData } = query
  const rows = data?.items ?? []
  const total = data?.total ?? 0
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const [main, ...others] = columns

  // The last entry of the last page was deleted.
  useEffect(() => {
    if (data && !isPlaceholderData && page > pages) setPage(pages)
  }, [data, isPlaceholderData, page, pages, setPage])

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h2>
          <p className="text-slate-600 mt-1 text-sm sm:text-base">{description}</p>
        </div>
        {action}
      </div>

      {notice && <p className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-slate-700">{notice}</p>}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative flex-1 sm:max-w-xs sm:min-w-56">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            type="search"
            aria-label={searchLabel}
            placeholder={`${searchLabel}...`}
            maxLength={100}
            value={state.searchText}
            onChange={(e) => state.setSearchText(e.target.value)}
            className="pl-10 w-full"
          />
        </div>
        {filters}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg sm:text-xl">
            {noun.charAt(0).toUpperCase() + noun.slice(1)}
          </CardTitle>
          <CardDescription role="status">
            {data && !error &&
              (total === 0
                ? `0 ${noun}`
                : `${(page - 1) * pageSize + 1} to ${Math.min(page * pageSize, total)} of ${total} ${noun}`)}
          </CardDescription>
        </CardHeader>
        <CardContent aria-busy={isFetching}>
          {isPending ? (
            <div className="space-y-2" aria-label="Loading">
              {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : error ? (
            <div role="alert" className="text-center py-8 space-y-4">
              <p className="text-red-300">{errorText(error)}</p>
              <Button variant="outline" onClick={() => query.refetch()} disabled={isFetching}>
                {isFetching ? 'Please wait...' : 'Try Again'}
              </Button>
            </div>
          ) : rows.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No {noun} found</p>
          ) : (
            <div className={isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}>
              <ul className="space-y-3 md:hidden">
                {rows.map((row) => (
                  <li key={row.id} className="border rounded-lg p-4 space-y-3">
                    <div className="font-medium break-words">{main.cell(row)}</div>
                    <dl className="space-y-2 text-sm">
                      {others.map((column) => (
                        <div key={column.title} className="flex gap-3">
                          <dt className="w-24 shrink-0 text-muted-foreground">{column.title}</dt>
                          <dd className="min-w-0 break-words">{column.cell(row)}</dd>
                        </div>
                      ))}
                    </dl>
                    {actions && <div className="flex justify-end gap-1">{actions(row)}</div>}
                  </li>
                ))}
              </ul>

              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {columns.map((column) => <TableHead key={column.title}>{column.title}</TableHead>)}
                      {actions && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={row.id}>
                        {columns.map((column, i) => (
                          <TableCell key={column.title} className={column.className ?? (i === 0 ? 'font-medium' : undefined)}>
                            {column.cell(row)}
                          </TableCell>
                        ))}
                        {actions && (
                          <TableCell>
                            <div className="flex justify-end gap-1">{actions(row)}</div>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex flex-col gap-2 mt-6 pt-4 border-t sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-muted-foreground text-center sm:text-left">Page {page} of {pages}</span>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => setPage(page - 1)} disabled={page <= 1}>
                    Previous
                  </Button>
                  <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => setPage(page + 1)} disabled={page >= pages}>
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
