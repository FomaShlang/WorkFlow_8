import { requireUser } from '../../../../utils/session'
import { getRequest } from '../../../../services/requests'
import { db } from '../../../../utils/db'
const allowed = new Set(['image/png','image/jpeg','application/pdf','text/plain'])
export default defineEventHandler(async event => {
  const user=await requireUser(event), id=getRouterParam(event,'id') || ''
  if(!await getRequest(id,user)) throw createError({statusCode:404,statusMessage:'Request not found'})
  const length=Number(getHeader(event,'content-length') || 0)
  if(length > 5_500_000) throw createError({statusCode:413,statusMessage:'File too large'})
  const parts=await readMultipartFormData(event), file=parts?.find(p=>p.name==='file')
  if(!file?.filename || !file.type || !allowed.has(file.type) || file.data.length>5_000_000 || file.data.length===0) throw createError({statusCode:400,statusMessage:'Unsupported or oversized file'})
  const client=await db().connect()
  try { await client.query('BEGIN'); await client.query('SELECT id FROM requests WHERE id::text=$1 FOR UPDATE',[id]); const count=await client.query('SELECT count(*)::int AS n FROM attachments WHERE request_id::text=$1',[id]); if(count.rows[0].n>=5) throw createError({statusCode:409,statusMessage:'Attachment limit reached'}); const result=await client.query('INSERT INTO attachments(request_id,uploaded_by,filename,content_type,data) VALUES ($1,$2,$3,$4,$5) RETURNING id::text,filename,content_type AS "contentType"',[id,user.id,file.filename.slice(0,200),file.type,file.data]); await client.query('COMMIT'); return result.rows[0] } catch(e) { await client.query('ROLLBACK'); throw e } finally { client.release() }
})
