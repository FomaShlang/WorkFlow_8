import { db } from '../utils/db'
import type { SessionUser } from '../utils/session'
export async function getRequest(id: string, user: SessionUser) {
  const result = await db().query(`SELECT r.id::text, ('#' || (1000+r.id)) AS number, r.title, r.description, c.name AS client,
    coalesce(a.name,'Не назначен') AS assignee, r.status,r.priority,r.created_at AS "createdAt",r.updated_at AS "updatedAt",r.version,
    coalesce((SELECT json_agg(json_build_object('id',cm.id::text,'author',u.name,'role',u.role,'at',cm.created_at,'text',cm.text) ORDER BY cm.created_at) FROM comments cm JOIN users u ON u.id=cm.author_id WHERE cm.request_id=r.id),'[]'::json) AS comments,
    '[]'::json AS timeline FROM requests r JOIN customers c ON c.id=r.customer_id LEFT JOIN users a ON a.id=r.assignee_id
    WHERE r.id::text=$1 AND ($2 <> 'client' OR r.created_by::text=$3)`, [id,user.role,user.id])
  return result.rows[0] as Record<string, unknown> | undefined
}

import { canTransition, type RequestStatus } from '../../shared/utils/transitions'

export interface RequestPatch { status?: RequestStatus; priority?: 'low' | 'medium' | 'high' | 'critical'; assigneeId?: string | null; reason?: string; version: number }
export async function updateRequest(id: string, user: SessionUser, input: RequestPatch) {
  const client = await db().connect()
  try {
    await client.query('BEGIN')
    const found = await client.query<{status: RequestStatus; version: number}>('SELECT status,version FROM requests WHERE id::text=$1 FOR UPDATE', [id])
    const row = found.rows[0]
    if (!row) throw createError({ statusCode: 404, statusMessage: 'Request not found' })
    if (row.version !== input.version) throw createError({ statusCode: 409, statusMessage: 'Request was modified' })
    if (input.status && input.status !== row.status && !canTransition(row.status,input.status,input.reason)) throw createError({ statusCode: 409, statusMessage: 'Invalid status transition' })
    if (input.assigneeId) {
      const assignee = await client.query("SELECT id FROM users WHERE id::text=$1 AND active AND role IN ('agent','operator','admin')", [input.assigneeId])
      if (!assignee.rowCount) throw createError({ statusCode: 409, statusMessage: 'Assignee unavailable' })
    }
    await client.query('UPDATE requests SET status=coalesce($2,status),priority=coalesce($3,priority),assignee_id=CASE WHEN $4 THEN $5::bigint ELSE assignee_id END,escalation_reason=CASE WHEN $2=\'escalated\' THEN $6 ELSE escalation_reason END,updated_at=now(),version=version+1 WHERE id::text=$1', [id,input.status ?? null,input.priority ?? null,input.assigneeId !== undefined,input.assigneeId ?? null,input.reason ?? null])
    if (input.assigneeId) await client.query("INSERT INTO notifications(user_id,request_id,kind,message) VALUES ($1,$2,'assignment','Вам назначена заявка')",[input.assigneeId,id])
    if (input.status === 'escalated' && row.status !== 'escalated') {
      await client.query("INSERT INTO notifications(user_id,request_id,kind,message) SELECT id,$1,'escalation','Заявка эскалирована' FROM users WHERE active AND role IN ('operator','admin')", [id])
    }
    await client.query('COMMIT')
  } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
  return getRequest(id,user)
}
