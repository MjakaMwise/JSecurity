import { useEffect, useState } from 'react'

/** The page, the search text and the filters of a list. Every change of a search or a filter starts at page 1. */
export function useListState<F extends Record<string, string>>(firstFilters: F) {
  const [page, setPage] = useState(1)
  const [searchText, setSearchText] = useState('')
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(firstFilters)

  // The server is asked when somebody stops typing, not for every letter.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchText.trim() === search) return
      setSearch(searchText.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchText, search])

  return {
    page,
    setPage,
    search,
    searchText,
    setSearchText,
    filters,
    setFilter: (name: keyof F, value: string) => {
      setFilters((before) => ({ ...before, [name]: value }))
      setPage(1)
    },
  }
}

export type ListState = Pick<
  ReturnType<typeof useListState>,
  'page' | 'setPage' | 'search' | 'searchText' | 'setSearchText'
>
