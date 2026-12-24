import { createResource } from './resource'

export interface Service {
  id: number
  name: string
  description: string
  category: string
  features: string[]
  is_active: boolean
  created_at: string
  updated_at: string
}

export type ServiceValues = Omit<Service, 'id' | 'created_at' | 'updated_at'>

export const services = createResource<Service, ServiceValues>('/services')
