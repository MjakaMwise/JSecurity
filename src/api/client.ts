import { askServer, ServerError } from '@/lib/server'

export interface Tokens {
  access_token: string
  refresh_token: string
}

const ACCESS = 'accessToken'
const REFRESH = 'refreshToken'

export const tokens = {
  access: () => localStorage.getItem(ACCESS) ?? '',
  refresh: () => localStorage.getItem(REFRESH) ?? '',
  save: (given: Tokens) => {
    localStorage.setItem(REFRESH, given.refresh_token)
    localStorage.setItem(ACCESS, given.access_token)
  },
  clear: () => {
    localStorage.removeItem(ACCESS)
    localStorage.removeItem(REFRESH)
  },
}

/** Called when the server no longer accepts this sign-in. */
let onSessionEnd = () => {}
export const whenSessionEnds = (callback: () => void) => {
  onSessionEnd = callback
}

/** Only one tab at a time may use the refresh token, because it works once. */
const oneTabAtATime = <T>(work: () => Promise<T>): Promise<T> =>
  navigator.locks ? navigator.locks.request('jsecurity-refresh', work) : work()

let refreshing: Promise<boolean> | null = null

const refresh = (refused: string): Promise<boolean> => {
  refreshing ??= oneTabAtATime(async () => {
    if (tokens.access() !== refused) return tokens.access() !== '' // another tab was faster
    try {
      tokens.save(await askServer<Tokens>('/auth/refresh', { method: 'POST', body: { refresh_token: tokens.refresh() } }))
      return true
    } catch (error) {
      // Without an answer nobody is signed out. The next try can work.
      if (!(error instanceof ServerError) || error.status !== 401) throw error
      return tokens.access() !== refused && tokens.access() !== ''
    }
  }).finally(() => {
    refreshing = null
  })
  return refreshing
}

const request = async <T>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> => {
  const token = tokens.access()
  try {
    return await askServer<T>(path, { method, body, token })
  } catch (error) {
    if (!(error instanceof ServerError) || error.status !== 401) throw error
    if (token && tokens.refresh() && (await refresh(token))) {
      return askServer<T>(path, { method, body, token: tokens.access() })
    }
    tokens.clear()
    onSessionEnd()
    throw error
  }
}

/** Questions to the server in the name of the person who is signed in. */
export const apiClient = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: (path: string) => request<null>('DELETE', path),
}
