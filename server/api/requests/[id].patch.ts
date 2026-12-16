import { z } from 'zod'
import { requireUser } from '../../utils/session'
import { updateRequest } from '../../services/requests'
import { requestStatuses } from '../../../shared/utils/transitions'
const schema = z.object({ status: z.enum(requestStatuses).optional(), priority: z.enum(['low','medium','high','critical']).optional(), assigneeId: z.string().regex(/^\d+$/).nullable().optional(), reason: z.string().max(1000).optional(), version: z.number().int().positive() }).strict()
export default defineEventHandler(async event => {
  const user = await requireUser(event)
  if (user.role === 'client') throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid input' })
  return updateRequest(getRouterParam(event, 'id') || '', user, parsed.data)
})
