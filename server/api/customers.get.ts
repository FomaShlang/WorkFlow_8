import { requireUser } from '../utils/session'
import { db } from '../utils/db'
export default defineEventHandler(async event => { const user=await requireUser(event); return (await db().query("SELECT id::text,name FROM customers WHERE $1 <> 'client' OR id::text=$2 ORDER BY name",[user.role,user.customerId])).rows })
