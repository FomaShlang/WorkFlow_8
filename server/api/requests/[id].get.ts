import { requireUser } from '../../utils/session'
import { getRequest } from '../../services/requests'
export default defineEventHandler(async event => {
  const user = await requireUser(event)
  const request = await getRequest(getRouterParam(event, 'id') || '', user)
  if (!request) throw createError({ statusCode: 404, statusMessage: 'Request not found' })
  return request
})
