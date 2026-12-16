import { requireUser } from '../../utils/session'
import { db } from '../../utils/db'
export default defineEventHandler(async event => {
  const user = await requireUser(event), q = getQuery(event)
  const value = (key: string) => typeof q[key] === 'string' ? q[key].trim() : ''
  const page = Math.max(1,Math.min(10000,Number.parseInt(value('page'),10)||1)), pageSize = Math.max(1,Math.min(100,Number.parseInt(value('pageSize'),10)||8))
  const order = value('sort') === 'oldest' ? 'r.created_at ASC' : value('sort') === 'title' ? 'r.title ASC' : 'r.updated_at DESC'
  const params = [user.role,user.id,value('status'),value('priority'),value('search')]
  const where = "WHERE ($1 <> 'client' OR r.created_by::text=$2) AND ($3='' OR r.status=$3) AND ($4='' OR r.priority=$4) AND ($5='' OR r.title ILIKE '%' || $5 || '%' OR c.name ILIKE '%' || $5 || '%' OR ('#' || (1000+r.id)) ILIKE '%' || $5 || '%')"
  const count = await db().query(`SELECT count(*)::int AS total FROM requests r JOIN customers c ON c.id=r.customer_id ${where}`,params)
  const result = await db().query(`SELECT r.id::text,('#' || (1000+r.id)) AS number,r.title,r.description,c.name AS client,coalesce(u.name,'Не назначен') AS assignee,r.status,r.priority,r.created_at AS "createdAt",r.updated_at AS "updatedAt",r.version FROM requests r JOIN customers c ON c.id=r.customer_id LEFT JOIN users u ON u.id=r.assignee_id ${where} ORDER BY ${order},r.id DESC LIMIT $6 OFFSET $7`, [...params,pageSize,(page-1)*pageSize])
  return { items: result.rows,total: count.rows[0].total,page,pageSize }
})
