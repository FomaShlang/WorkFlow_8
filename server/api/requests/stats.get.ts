import { requireUser } from '../../utils/session'
import { db } from '../../utils/db'
export default defineEventHandler(async event => {
 const user=await requireUser(event)
 const result=await db().query(`SELECT count(*)::int AS total, count(*) FILTER (WHERE status='in_progress')::int AS "inProgress", count(*) FILTER (WHERE priority IN ('high','critical'))::int AS urgent, count(*) FILTER (WHERE status IN ('resolved','closed'))::int AS resolved FROM requests WHERE $1 <> 'client' OR created_by::text=$2`,[user.role,user.id])
 return result.rows[0]
})
