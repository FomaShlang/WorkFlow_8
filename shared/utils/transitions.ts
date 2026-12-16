export const requestStatuses = ['new', 'in_progress', 'waiting', 'resolved', 'closed', 'escalated'] as const
export type RequestStatus = typeof requestStatuses[number]
export const allowedTransitions: Readonly<Record<RequestStatus, readonly RequestStatus[]>> = {
  new: ['in_progress', 'escalated'],
  in_progress: ['new', 'waiting', 'resolved', 'escalated'],
  waiting: ['in_progress', 'resolved', 'escalated'],
  resolved: ['closed', 'in_progress'],
  closed: ['in_progress'],
  escalated: ['in_progress', 'waiting', 'resolved']
}
export function canTransition(from: RequestStatus, to: RequestStatus, reason?: string): boolean {
  return allowedTransitions[from].includes(to) && (to !== 'escalated' || !!reason?.trim())
}
