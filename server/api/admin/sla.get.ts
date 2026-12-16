import { requireUser } from '../../utils/session'
import { db } from '../../utils/db'
export default defineEventHandler(async event => { const user=await requireUser(event); if(user.role!=='admin') throw createError({statusCode:403,statusMessage:'Forbidden'}); return (await db().query('SELECT priority,response_minutes AS "responseMinutes" FROM sla_settings ORDER BY response_minutes')).rows })
