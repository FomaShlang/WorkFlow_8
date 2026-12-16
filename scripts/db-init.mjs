import { readFile } from 'node:fs/promises'
import { scryptSync, randomBytes } from 'node:crypto'
import pg from 'pg'

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL before initializing the database')
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const hash = password => { const salt = randomBytes(16).toString('hex'); return `scrypt:${salt}:${scryptSync(password, salt, 64).toString('hex')}` }
try {
  await pool.query(await readFile(new URL('../db/migrations/001_initial.sql', import.meta.url), 'utf8'))
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const existing = await client.query('SELECT 1 FROM users LIMIT 1')
    if (!existing.rowCount) {
      const customer = await client.query("INSERT INTO customers(name) VALUES ('ООО «Вектор»') RETURNING id")
      const customerId = customer.rows[0].id
      const roles = ['client', 'operator', 'agent', 'admin']
      for (const role of roles) await client.query('INSERT INTO users(email,name,password_hash,role,customer_id) VALUES ($1,$2,$3,$4,$5)', [`${role}@workflow.local`, role, hash('workflow-demo'), role, role === 'client' ? customerId : null])
      const category = await client.query("INSERT INTO categories(name) VALUES ('Общие вопросы') RETURNING id")
      await client.query("INSERT INTO sla_settings(priority,response_minutes) VALUES ('critical',60),('high',240),('medium',480),('low',1440)")
      await client.query("INSERT INTO requests(title,description,customer_id,created_by,category_id) SELECT 'Не работает вход в CRM','Нужна помощь с доступом',$1,id,$2 FROM users WHERE role='client'", [customerId, category.rows[0].id])
    }
    await client.query('COMMIT')
  } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
  console.log('Database initialized; demo login: admin@workflow.local / workflow-demo')
} finally { await pool.end() }
