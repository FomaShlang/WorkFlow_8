import { Pool } from 'pg'
let pool: Pool | undefined
export function db() {
  if (!process.env.DATABASE_URL) throw createError({ statusCode: 503, statusMessage: 'Database is not configured' })
  return pool ??= new Pool({ connectionString: process.env.DATABASE_URL })
}
