# WorkFlow — задание 8

Учебное приложение Nuxt 4 / Nitro с PostgreSQL. В проекте есть работа с заявками, роли и серверные сессии. Текущее состояние и ограничения описаны в `STATUS.md` и `WORK_IN_PROGRESS.md`.

## Запуск

Установите Node.js 22 и Docker Desktop. В папке проекта выполните:

```bash
docker compose up -d
cp .env.example .env
npm ci
npm run db:init
npm run dev
```

Откройте http://localhost:3000. Учебные аккаунты: `client@workflow.local`, `operator@workflow.local`, `agent@workflow.local`, `admin@workflow.local`; пароль `workflow-demo`. Эти данные предназначены только для локального запуска. Для остановки базы используйте `docker compose down`. Команда `docker compose down -v` дополнительно удалит все данные базы.

## Проверки

`npm run typecheck` и `npm run build` проверяют типы и сборку. Интеграционные тесты требуют запущенное приложение и отдельную заполненную тестовую базу: `npm run test:integration`.

Для браузерных проверок установите Chromium: `npx playwright install chromium`, затем запустите `npm run test:e2e`. Тесты изменяют данные базы, поэтому используйте отдельную тестовую базу.

Публичный адрес для canonical и sitemap задаётся через `NUXT_PUBLIC_SITE_URL` в `.env`. Предварительные измерения находятся в `docs/PERFORMANCE.md`.

Архитектурные решения и известные ограничения приведены в `docs/ARCHITECTURE.md`.
