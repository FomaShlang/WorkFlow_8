import type { ApiRequest } from '~/types/api'
import type { SupportRequest } from '~/types'
export function mapRequest(r: ApiRequest): SupportRequest {
  return { ...r, description: r.description || 'Описание не указано.', client: r.client || 'Не указан', assignee: r.assignee || 'Не назначен', updatedAt: r.updatedAt || r.createdAt, timeline: r.timeline ?? [], comments: r.comments ?? [] }
}
