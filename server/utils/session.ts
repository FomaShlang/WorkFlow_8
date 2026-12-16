import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'
import { db } from './db'
export type Role = 'client' | 'operator' | 'agent' | 'admin'
export interface SessionUser { id: string; name: string; email: string; role: Role; customerId: string | null }
const digest = (token: string) => createHash('sha256').update(token).digest('hex')
export function validPassword(password: string, hash: string) {
  const [type, salt, hex] = hash.split(':')
  if (type !== 'scrypt' || !salt || !hex || !/^[a-f0-9]{128}$/i.test(hex)) return false
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hex, 'hex'))
}
export async function startSession(event: H3Event, userId: string) {
  const token = randomBytes(32).toString('hex')
  await db().query("INSERT INTO sessions (id_hash,user_id,expires_at) VALUES ($1,$2,now() + interval '7 days')", [digest(token), userId])
  setCookie(event, 'workflow_session', token, { httpOnly: true, sameSite: 'lax', secure: getRequestURL(event).protocol === 'https:', path: '/', maxAge: 604800 })
}
export async function endSession(event: H3Event) {
  const token = getCookie(event, 'workflow_session')
  if (token) await db().query('DELETE FROM sessions WHERE id_hash=$1', [digest(token)])
  deleteCookie(event, 'workflow_session', { path: '/' })
}
export async function requireUser(event: H3Event): Promise<SessionUser> {
  const token = getCookie(event, 'workflow_session')
  if (!token) throw createError({ statusCode: 401, statusMessage: 'Authentication required' })
  const result = await db().query<SessionUser>('SELECT u.id::text AS id,u.name,u.email,u.role,u.customer_id::text AS "customerId" FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id_hash=$1 AND s.expires_at > now() AND u.active', [digest(token)])
  if (!result.rows[0]) throw createError({ statusCode: 401, statusMessage: 'Authentication required' })
  return result.rows[0]
}
