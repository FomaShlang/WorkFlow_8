export type Status = 'new' | 'in_progress' | 'waiting' | 'resolved' | 'closed' | 'escalated'
export type Priority = 'low' | 'medium' | 'high' | 'critical'
export type Scenario = 'ok' | 'empty' | 'error'
export type LoadState = 'idle' | 'loading' | 'success' | 'error'

export interface TimelineEvent {
  id: string
  at: string
  title: string
  text?: string
  author: string
}

export interface RequestComment {
  id: string
  author: string
  role: string
  at: string
  text: string
}

export interface SupportRequest {
  id: string
  number: string
  title: string
  description: string
  client: string
  assignee: string
  status: Status
  priority: Priority
  createdAt: string
  updatedAt: string
  timeline: TimelineEvent[]
  comments: RequestComment[]
}
