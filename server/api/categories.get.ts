import { requireUser } from '../utils/session'
import { db } from '../utils/db'
export default defineEventHandler(async event => { await requireUser(event); return (await db().query('SELECT id::text,name FROM categories ORDER BY name')).rows })
