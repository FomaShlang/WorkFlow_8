import { test, expect } from '@playwright/test'

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login')
  await page.getByLabel('Рабочая почта').fill('operator@workflow.local')
  await page.getByLabel('Пароль').fill('workflow-demo')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page).toHaveURL(/\/dashboard/)
}

test('ошибка сервера возвращает прежний приоритет', async ({ page }) => {
  await login(page)
  await page.goto('/requests/1')
  const priority = page.locator('#d-priority')
  const serverRequest = await page.request.get('/api/requests/1')
  expect(serverRequest.ok()).toBeTruthy()
  const old = (await serverRequest.json()).priority as string
  await expect(priority).toHaveValue(old)
  await page.route('**/api/requests/1', async route => {
    if (route.request().method() === 'PATCH') await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ message: 'temporary error' }) })
    else await route.continue()
  })
  await priority.selectOption(old === 'low' ? 'high' : 'low')
  await expect(page.getByRole('alert')).toContainText('восстановлено')
  await expect(priority).toHaveValue(old)
})

test('фильтры и настройка интерфейса сохраняются после обновления', async ({ page }) => {
  await login(page)
  await page.goto('/requests?status=new&priority=medium')
  await expect(page.locator('#status')).toHaveValue('new')
  await expect(page.locator('#priority')).toHaveValue('medium')
  const compact = page.getByLabel('Компактная таблица')
  await compact.check()
  await page.reload()
  await expect(compact).toBeChecked()
  await expect(page.locator('#status')).toHaveValue('new')
  await expect(page.locator('#priority')).toHaveValue('medium')
})

test('конфликт версии возвращает предыдущий приоритет и объясняет причину', async ({ page }) => {
  await login(page)
  await page.goto('/requests/1')
  const response = await page.request.get('/api/requests/1')
  const old = (await response.json()).priority as string
  const priority = page.locator('#d-priority')
  await expect(priority).toHaveValue(old)
  await page.route('**/api/requests/1', async route => {
    if (route.request().method() === 'PATCH') await route.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ message: 'conflict' }) })
    else await route.continue()
  })
  await priority.selectOption(old === 'low' ? 'high' : 'low')
  await expect(page.getByRole('alert')).toContainText('Заявка изменилась')
  await expect(priority).toHaveValue(old)
})

test('двойная отправка создаёт один комментарий', async ({ page }) => {
  await login(page)
  await page.goto('/requests/1')
  const message = `Регрессия ${Date.now()}`
  let count = 0
  await page.route('**/api/requests/1/comments', async route => {
    if (route.request().method() === 'POST') count++
    await route.continue()
  })
  await page.getByLabel('Новый комментарий').fill(message)
  await page.locator('form').filter({ has: page.getByLabel('Новый комментарий') }).evaluate((form: HTMLFormElement) => { form.requestSubmit(); form.requestSubmit() })
  await expect(page.getByText(message, { exact: true })).toHaveCount(1)
  expect(count).toBe(1)
  await page.reload()
  await expect(page.getByText(message, { exact: true })).toHaveCount(1)
})
