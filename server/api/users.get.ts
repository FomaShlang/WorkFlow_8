import { requireUser } from '../utils/session'
import { db } from '../utils/db'
export default defineEventHandler(async event => { const user=await requireUser(event); if (user.role==='client') return []; return (await db().query("SELECT id::text,name FROM users WHERE active AND role IN ('agent','operator','admin') ORDER BY name")).rows })
