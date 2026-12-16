import { z } from 'zod'
import { requireUser } from '../../utils/session'
import { db } from '../../utils/db'
export default defineEventHandler(async event => {
 const user=await requireUser(event); if(user.role!=='admin') throw createError({statusCode:403,statusMessage:'Forbidden'})
 const input=z.object({priority:z.enum(['low','medium','high','critical']),responseMinutes:z.number().int().min(1).max(525600)}).strict().safeParse(await readBody(event))
 if(!input.success) throw createError({statusCode:400,statusMessage:'Invalid SLA'})
 await db().query('INSERT INTO sla_settings(priority,response_minutes) VALUES ($1,$2) ON CONFLICT(priority) DO UPDATE SET response_minutes=excluded.response_minutes',[input.data.priority,input.data.responseMinutes]); return {ok:true}
})
