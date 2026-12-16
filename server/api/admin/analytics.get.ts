import { requireUser } from '../../utils/session'
import { db } from '../../utils/db'
export default defineEventHandler(async event => {
  const user = await requireUser(event)
  if (user.role !== 'admin') throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  const [statuses, agents, sla] = await Promise.all([
    db().query('SELECT status,count(*)::int AS total FROM requests GROUP BY status ORDER BY status'),
    db().query("SELECT u.id::text, u.name, count(r.id)::int AS total FROM users u LEFT JOIN requests r ON r.assignee_id=u.id AND r.status NOT IN ('closed','resolved') WHERE u.role IN ('agent','operator','admin') AND u.active GROUP BY u.id ORDER BY u.name"),
    db().query("SELECT r.priority, count(*)::int AS total, count(*) FILTER (WHERE now() > r.created_at + s.response_minutes * interval '1 minute')::int AS overdue FROM requests r JOIN sla_settings s ON s.priority=r.priority WHERE r.status NOT IN ('closed','resolved') GROUP BY r.priority ORDER BY r.priority")
  ])
  return { statuses: statuses.rows, agents: agents.rows, sla: sla.rows }
})
