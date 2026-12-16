import { requireUser } from '../../utils/session'
import { db } from '../../utils/db'
export default defineEventHandler(async event => {
  const user = await requireUser(event)
  await db().query(`INSERT INTO notifications(user_id,request_id,kind,message)
    SELECT r.assignee_id,r.id,'sla_due','Приближается срок заявки' FROM requests r
    JOIN sla_settings s ON s.priority=r.priority
    WHERE r.assignee_id::text=$1 AND r.status NOT IN ('closed','resolved')
      AND now() >= r.created_at + (s.response_minutes * interval '1 minute') * 0.8
    ON CONFLICT (user_id,request_id,kind) WHERE kind='sla_due' DO NOTHING`, [user.id])
  return (await db().query('SELECT id::text,request_id::text AS "requestId",kind,message,created_at AS "createdAt",read_at AS "readAt" FROM notifications WHERE user_id::text=$1 ORDER BY created_at DESC LIMIT 100',[user.id])).rows
})
