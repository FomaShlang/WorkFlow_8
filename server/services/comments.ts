import type { SessionUser } from '../utils/session'
import { db } from '../utils/db'
import { getRequest } from './requests'

export async function addComment(id: string, user: SessionUser, text: string) {
  if (!await getRequest(id, user)) throw createError({ statusCode: 404, statusMessage: 'Request not found' })
  await db().query('INSERT INTO comments(request_id,author_id,text) VALUES ($1,$2,$3)', [id,user.id,text])
  return getRequest(id,user)
}
