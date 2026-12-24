/**
 * Sample data for looking at the admin area without a server (VITE_USE_MOCK=true, development only).
 * Everything here is made up and says so. It lives in the memory of the page and is never part of the finished website.
 */
import { ServerError } from '@/lib/server'
import type { AuditLog } from './audit'
import type { BlogPost } from './blog'
import type { ContactMessage } from './messages'
import type { Review } from './reviews'
import type { Service } from './services'
import type { TeamMember } from './team'
import type { User, UserRole } from './users'

type Row = { id: number } & Record<string, unknown>

const day = (n: number) => new Date(Date.UTC(2026, 0, n, 8)).toISOString()
const now = () => new Date().toISOString()
const make = <T>(count: number, row: (n: number) => T): T[] => Array.from({ length: count }, (_, i) => row(count - i))
const stamps = (n: number) => ({ created_at: day(n), updated_at: day(n) })
const pick = <T>(list: T[], n: number): T => list[n % list.length]

const roles: UserRole[] = ['editor', 'admin', 'super_admin']

const users: User[] = [
  ...roles.map((role, i) => ({
    id: i + 1, username: `sample.${role.replace('_', '-')}`, email: `${role.replace('_', '-')}@example.com`, role,
    mfa_enabled: false, is_active: true, ...stamps(i + 1),
  })),
  { id: 4, username: 'sample.former', email: 'former@example.com', role: 'editor', mfa_enabled: true, is_active: false, ...stamps(4) },
]

const blog: BlogPost[] = make(12, (n) => ({
  id: n, title: `Sample post ${n}`, slug: `sample-post-${n}`, category: pick(['Cybersecurity', 'Physical Security', 'Consulting'], n),
  author: 'Sample Author', excerpt: 'This sample shows how the summary of a post looks.',
  content: '## A heading\n\nThis is sample text with **bold words**.\n\n- First point\n- Second point', tags: ['sample'],
  published: n % 3 !== 0, published_at: n % 3 !== 0 ? day(n) : null, created_by_id: (n % 2) + 1, ...stamps(n),
}))

const reviews: Review[] = make(11, (n) => ({
  id: n, name: `Sample Client ${n}`, role: 'Manager, Sample Company', service: pick(['Guarding', 'Cybersecurity'], n),
  quote: 'This is a sample text, not the words of a real client.', rating: (n % 5) + 1, date: 'Jan 2026', verified: n % 2 === 0,
  created_by_id: (n % 2) + 1, ...stamps(n),
}))

const team: TeamMember[] = make(4, (n) => ({
  id: n, name: `Sample Person ${n}`, position: pick(['Site Supervisor', 'CCTV Technician'], n), department: pick(['Guarding', 'CCTV & Electronics'], n),
  email: `person${n}@example.com`, phone: null, bio: 'A sample text about this person.', published: n % 2 === 0, ...stamps(n),
}))

const services: Service[] = make(4, (n) => ({
  id: n, name: `Sample Service ${n}`, description: 'A sample text about this service.', category: pick(['Guarding', 'CCTV & Surveillance'], n),
  features: ['Sample point'], is_active: n !== 4, ...stamps(n),
}))

const messages: ContactMessage[] = make(3, (n) => ({
  id: n, name: `Sample Visitor ${n}`, email: `visitor${n}@example.com`, phone: '', company: '', message: 'This is a sample message.',
  handled: n === 1, created_at: day(n),
}))

const logs: AuditLog[] = []

interface Table {
  rows: Row[]
  entity: string
  search: string[]
  /** Who may use it. */
  role: UserRole
  /** The field that puts an entry on the website. */
  online?: string
}

const table = (rows: unknown[], entity: string, search: string[], role: UserRole, online?: string): Table => ({
  rows: rows as Row[], entity, search, role, online,
})

const tables: Record<string, Table> = {
  blog: table(blog, 'blog', ['title', 'author'], 'editor', 'published'),
  reviews: table(reviews, 'review', ['name', 'quote'], 'editor', 'verified'),
  team: table(team, 'team', ['name', 'position'], 'admin', 'published'),
  services: table(services, 'service', ['name', 'description'], 'admin', 'is_active'),
  messages: table(messages, 'message', ['name', 'email', 'message'], 'admin'),
  'audit-logs': table(logs, '', ['username', 'entity_id'], 'admin'),
  users: table(users, 'user', ['username', 'email'], 'super_admin'),
}

const listPage = (rows: Row[], params: URLSearchParams, search: string[]) => {
  const skip = Number(params.get('skip') ?? 0)
  const limit = Number(params.get('limit') ?? 20)
  const found = rows.filter((row) =>
    [...params].every(([name, value]) => {
      if (name === 'skip' || name === 'limit') return true
      if (name === 'search') return search.some((field) => String(row[field]).toLowerCase().includes(value.toLowerCase()))
      if (name === 'min_rating') return Number(row.rating) >= Number(value)
      return String(row[name]) === value
    }),
  )
  return { items: found.slice(skip, skip + limit).map((row) => ({ ...row })), total: found.length, skip, limit }
}

const note = (user: User, action: AuditLog['action'], entity_type: string, id: number, old_values: Row | null, new_values: Row | null) => {
  logs.unshift({
    id: logs.length + 1, user_id: user.id, username: user.username, action, entity_type, entity_id: id,
    old_values, new_values, timestamp: now(), ip_address: null,
  })
}

const isRole = (value: unknown): value is UserRole => roles.includes(value as UserRole)

const answerAuth = (step: string, body: Row, user: User | undefined) => {
  if (step === 'demo' && isRole(body.role)) return { access_token: body.role, refresh_token: body.role }
  if (step === 'refresh') return { access_token: body.refresh_token, refresh_token: body.refresh_token }
  if (step === 'logout') return null
  if (step === 'me' && user) return { ...user }
  throw new ServerError('This does not work in the demo. It needs the real server.', 400)
}

/** Answers like the server would. The token of the demo is simply the name of the role. */
export const answerWithSamples = (method: string, path: string, body: unknown, token?: string): unknown => {
  const url = new URL(path, 'http://demo')
  const [, area, second, step, last] = url.pathname.split('/')
  const values = (body ?? {}) as Row
  const user = users.find((one) => one.id === roles.indexOf(token as UserRole) + 1)

  if (area === 'auth') return answerAuth(second, values, user)
  if (area === 'public') {
    const { rows, online } = tables[second]
    return listPage(rows.filter((row) => row[online]), url.searchParams, [])
  }

  const found = tables[area]
  if (!found) throw new ServerError('This does not exist.', 404)
  if (!user) throw new ServerError('Please sign in.', 401)
  if (roles.indexOf(user.role) < roles.indexOf(found.role)) throw new ServerError('Your role does not allow this.', 403)
  const { rows, entity, search, online } = found

  if (method === 'GET') return listPage(rows, url.searchParams, search)

  if (method === 'POST') {
    const row: Row = {
      ...(area === 'users' ? { is_active: true, mfa_enabled: false } : { created_by_id: user.id }),
      ...values, id: Math.max(0, ...rows.map((one) => one.id)) + 1, created_at: now(), updated_at: now(),
    }
    delete row.password
    if (area === 'blog') row.published_at = values.published ? now() : null
    rows.unshift(row)
    note(user, 'CREATE', entity, row.id, null, { ...row })
    return { ...row }
  }

  const at = rows.findIndex((row) => row.id === Number(second))
  if (at < 0) throw new ServerError('This entry no longer exists.', 404)
  const old = rows[at]
  if (user.role === 'editor' && (old.created_by_id !== user.id || old[online])) {
    throw new ServerError('Editors can only change their own entries that are not on the website yet.', 403)
  }

  if (method === 'DELETE') {
    rows.splice(at, 1)
    note(user, 'DELETE', entity, old.id, old, null)
    return null
  }

  const change: Record<string, unknown> =
    step === 'activate' ? { is_active: true }
      : step === 'deactivate' ? { is_active: false }
        : step === 'mfa' && last === 'reset' ? { mfa_enabled: false }
          : { ...values }
  delete change.seen_updated_at
  delete change.password
  if (area === 'blog' && change.published && !old.published_at) change.published_at = now()
  rows[at] = { ...old, ...change, updated_at: now() }
  const before = Object.fromEntries(Object.keys(change).map((name) => [name, old[name]])) as Row
  note(user, 'UPDATE', entity, old.id, before, change as Row)
  return { ...rows[at] }
}
