import { createResource } from './resource'

export interface BlogPost {
  id: number
  title: string
  slug: string
  content: string
  excerpt: string
  category: string
  author: string
  tags: string[]
  published: boolean
  published_at: string | null
  created_at: string
  updated_at: string
  created_by_id: number
}

export type BlogPostValues = Omit<BlogPost, 'id' | 'published_at' | 'created_at' | 'updated_at' | 'created_by_id'>

export const blogPosts = createResource<BlogPost, BlogPostValues>('/blog')
