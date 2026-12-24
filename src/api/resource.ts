import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from './client'
import { forgetPublicContent } from '@/lib/publicContent'

export interface Page<T> {
  items: T[]
  total: number
  skip: number
  limit: number
}

export type Filters = Record<string, string | number | boolean | undefined>

/** One page of a list. The server searches and filters, so the numbers are right for all entries. */
export function useServerList<T>(path: string, page: number, pageSize: number, filters: Filters) {
  const query = new URLSearchParams({ skip: String((page - 1) * pageSize), limit: String(pageSize) })
  for (const [name, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') query.set(name, String(value))
  }
  return useQuery({
    queryKey: [path, query.toString()],
    queryFn: () => apiClient.get<Page<T>>(`${path}?${query}`),
    placeholderData: keepPreviousData,
  })
}

/** A change on the server. Afterwards all lists are loaded again, and so is what visitors see. */
export function useServerChange<Input>(change: (input: Input) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => {
      forgetPublicContent()
      return queryClient.invalidateQueries()
    },
  })
}

interface Entry {
  id: number
  updated_at?: string
}

/** List, save and delete for one kind of entry, such as posts or reviews. */
export function createResource<Item extends Entry, Values extends object>(path: string) {
  return {
    useList: (page: number, pageSize: number, filters: Filters) => useServerList<Item>(path, page, pageSize, filters),
    useSave: () =>
      useServerChange(({ item, values }: { item: Item | null; values: Values }) =>
        item
          ? apiClient.put<Item>(`${path}/${item.id}`, { ...values, seen_updated_at: item.updated_at })
          : apiClient.post<Item>(path, values),
      ),
    useRemove: () => useServerChange((id: number) => apiClient.delete(`${path}/${id}`)),
  }
}
