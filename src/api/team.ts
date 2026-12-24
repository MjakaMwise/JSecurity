import { createResource } from './resource'

export interface TeamMember {
  id: number
  name: string
  position: string
  department: string
  email: string | null
  phone: string | null
  bio: string
  /** Shown on the website, without email and phone. */
  published: boolean
  created_at: string
  updated_at: string
}

export type TeamMemberValues = Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>

export const team = createResource<TeamMember, TeamMemberValues>('/team')
