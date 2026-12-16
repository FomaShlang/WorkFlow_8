import { z } from 'zod'
import { db } from '../../utils/db'
import { requireUser } from '../../utils/session'
import { getRequest } from '../../services/requests'
const schema = z.object({ title:z.string().trim().min(5).max(200),description:z.string().trim().max(5000).default(''),priority:z.enum(['low','medium','high','critical']),customerId:z.string().regex(/^\d+$/).optional() }).strict()
export default defineEventHandler(async event => {
  const user = await requireUser(event), input = schema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode:400,statusMessage:'Invalid request' })
  const customerId = user.role === 'client' ? user.customerId : input.data.customerId
  if (!customerId) throw createError({ statusCode:400,statusMessage:'Customer required' })
  const result = await db().query('INSERT INTO requests(title,description,priority,customer_id,created_by) SELECT $1,$2,$3,id,$5 FROM customers WHERE id::text=$4 RETURNING id::text', [input.data.title,input.data.description,input.data.priority,customerId,user.id])
  if (!result.rowCount) throw createError({ statusCode:400,statusMessage:'Customer not found' })
  return getRequest(result.rows[0].id,user)
})
