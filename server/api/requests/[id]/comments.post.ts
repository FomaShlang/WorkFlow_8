import { z } from 'zod'
import { requireUser } from '../../../utils/session'
import { addComment } from '../../../services/comments'
export default defineEventHandler(async event => {
  const user = await requireUser(event)
  const input = z.object({ text: z.string().trim().min(1).max(5000) }).strict().safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Invalid comment' })
  return addComment(getRouterParam(event, 'id') || '', user, input.data.text)
})
