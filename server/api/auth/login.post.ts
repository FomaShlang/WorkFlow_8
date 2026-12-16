import { z } from 'zod'
import { db } from '../../utils/db'
import { startSession, validPassword } from '../../utils/session'
const schema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(256) })
export default defineEventHandler(async event => {
  const body = schema.safeParse(await readBody(event))
  if (!body.success) throw createError({ statusCode: 400, statusMessage: 'Invalid input' })
  const result = await db().query<{ id: string; password_hash: string }>('SELECT id::text,password_hash FROM users WHERE lower(email)=lower($1) AND active', [body.data.email])
  const user = result.rows[0]
  if (!user || !validPassword(body.data.password, user.password_hash)) throw createError({ statusCode: 401, statusMessage: 'Invalid email or password' })
  await startSession(event, user.id)
  return { ok: true }
})
