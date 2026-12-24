import { createResource } from './resource'

export interface Review {
  id: number
  name: string
  role: string
  quote: string
  rating: number
  service: string
  date: string
  /** Checked by an admin. Only then is it on the website. */
  verified: boolean
  created_at: string
  updated_at: string
  created_by_id: number
}

export type ReviewValues = Omit<Review, 'id' | 'created_at' | 'updated_at' | 'created_by_id'>

export const reviews = createResource<Review, ReviewValues>('/reviews')
