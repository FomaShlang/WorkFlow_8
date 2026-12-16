import type { Priority, Status, TimelineEvent, RequestComment } from './index'
export interface ApiRequest {
  id: string; number: string; title: string; version: number; status: Status; priority: Priority; createdAt: string
  description?: string | null; client?: string | null; assignee?: string | null; updatedAt?: string | null
  timeline?: TimelineEvent[] | null; comments?: RequestComment[] | null
}
export interface ApiRequestPage { items: ApiRequest[]; total: number; page: number; pageSize: number }
export interface ApiUser { id: string; name: string }
export interface ApiCustomer { id: string; name: string }
export interface ApiCategory { id: string; name: string }
