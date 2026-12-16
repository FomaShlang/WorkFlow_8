import test from 'node:test'
import assert from 'node:assert/strict'

const root = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000'
const request = (path, options = {}) => fetch(root + path, { redirect: 'manual', ...options })

test('авторизация, ограничения роли и отзыв сессии', async () => {
  assert.equal((await request('/api/requests')).status, 401)
  const login = await request('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'client@workflow.local', password: 'workflow-demo' }) })
  assert.equal(login.status, 200)
  const cookie = login.headers.get('set-cookie')?.split(';')[0]
  assert.ok(cookie)
  const headers = { cookie, 'content-type': 'application/json' }
  assert.equal((await request('/api/requests', { headers })).status, 200)
  assert.equal((await request('/api/admin/sla', { headers })).status, 403)
  assert.equal((await request('/api/auth/logout', { method: 'POST', headers })).status, 200)
  assert.equal((await request('/api/requests', { headers })).status, 401)
})


test('клиент не может изменять заявку, оператор получает конфликт при старой версии', async () => {
  async function signIn(email) {
    const response = await request('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password: 'workflow-demo' }) })
    assert.equal(response.status, 200)
    return { cookie: response.headers.get('set-cookie').split(';')[0], 'content-type': 'application/json' }
  }
  const client = await signIn('client@workflow.local')
  const operator = await signIn('operator@workflow.local')
  const list = await request('/api/requests', { headers: client })
  const first = (await list.json()).items[0]
  assert.ok(first)
  const url = `/api/requests/${first.id}`
  const body = JSON.stringify({ priority: first.priority === 'high' ? 'low' : 'high', version: first.version })
  assert.equal((await request(url, { method: 'PATCH', headers: client, body })).status, 403)
  assert.equal((await request(url, { method: 'PATCH', headers: operator, body })).status, 200)
  assert.equal((await request(url, { method: 'PATCH', headers: operator, body })).status, 409)
})
