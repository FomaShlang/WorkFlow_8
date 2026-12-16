import type { Priority, Status } from '~/types'

export const statusLabels: Record<Status, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  waiting: 'Ожидает',
  resolved: 'Решена',
  closed: 'Закрыта',
  escalated: 'Эскалирована'
}

export const priorityLabels: Record<Priority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
  critical: 'Критичный'
}

export const statusOptions = (Object.keys(statusLabels) as Status[]).map(v => ({ value: v, label: statusLabels[v] }))
export const priorityOptions = (Object.keys(priorityLabels) as Priority[]).map(v => ({ value: v, label: priorityLabels[v] }))
