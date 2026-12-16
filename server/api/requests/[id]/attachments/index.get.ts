import { requireUser } from '../../../../utils/session'
import { getRequest } from '../../../../services/requests'
import { db } from '../../../../utils/db'
export default defineEventHandler(async event => { const user=await requireUser(event), id=getRouterParam(event,'id') || ''; if(!await getRequest(id,user)) throw createError({statusCode:404,statusMessage:'Request not found'}); return (await db().query('SELECT id::text,filename,content_type AS "contentType" FROM attachments WHERE request_id::text=$1 ORDER BY id',[id])).rows })
