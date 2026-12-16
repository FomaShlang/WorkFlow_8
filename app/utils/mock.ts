import type { Priority, RequestComment, Status, SupportRequest, TimelineEvent } from '~/types'

export const currentUser = {
  name: 'Анна Смирнова',
  email: 'anna.smirnova@workflow.local',
  role: 'Руководитель поддержки',
  team: 'Поддержка клиентов'
}

const agents = ['Анна Смирнова', 'Игорь Петров', 'Мария Козлова', 'Дмитрий Орлов']
const addHours = (iso: string, h: number) => new Date(new Date(iso + 'Z').getTime() + h * 3600_000).toISOString().slice(0, 19)

function build(
  n: number, title: string, client: string, status: Status, priority: Priority, created: string, description: string
): SupportRequest {
  const assignee = agents[n % agents.length]!
  const timeline: TimelineEvent[] = [
    { id: `${n}-t1`, at: created, title: 'Заявка создана', text: `Клиент: ${client}`, author: client }
  ]
  if (status !== 'new') timeline.push({ id: `${n}-t2`, at: addHours(created, 1), title: 'Назначен исполнитель', text: assignee, author: 'Система' })
  if (['in_progress', 'waiting', 'resolved', 'closed'].includes(status)) timeline.push({ id: `${n}-t3`, at: addHours(created, 2), title: 'Заявка взята в работу', author: assignee })
  if (status === 'waiting') timeline.push({ id: `${n}-t4`, at: addHours(created, 5), title: 'Ожидаем ответ клиента', text: 'Запрошены дополнительные данные', author: assignee })
  if (status === 'resolved' || status === 'closed') timeline.push({ id: `${n}-t5`, at: addHours(created, 8), title: 'Предложено решение', author: assignee })
  if (status === 'closed') timeline.push({ id: `${n}-t6`, at: addHours(created, 24), title: 'Заявка закрыта', author: assignee })

  const comments: RequestComment[] = [
    { id: `${n}-c1`, author: client, role: 'Клиент', at: addHours(created, 0.2), text: 'Добрый день! Проблема мешает работе, прошу помочь как можно скорее.' }
  ]
  if (status !== 'new') comments.push({ id: `${n}-c2`, author: assignee, role: 'Исполнитель', at: addHours(created, 2.5), text: 'Принято в работу. Уточняю детали и вернусь с обновлением.' })

  const last = timeline[timeline.length - 1]!
  return {
    id: String(n), number: `#${1000 + n}`, title, description, client, assignee,
    status, priority, createdAt: created, updatedAt: last.at, timeline, comments
  }
}

export const mockRequests: SupportRequest[] = [
  build(1, 'Не работает вход в CRM', 'ООО «Вектор»', 'new', 'critical', '2026-11-30T09:15:00', 'После обновления пароля пользователи не могут войти в CRM: система возвращает ошибку 403.'),
  build(2, 'Не отображаются отчёты за ноябрь', 'ИП Громов', 'in_progress', 'high', '2026-11-29T14:40:00', 'В разделе «Аналитика» пустая таблица, хотя данные за октябрь отображаются корректно.'),
  build(3, 'Подключить нового сотрудника', 'АО «Северсталь-Сервис»', 'in_progress', 'medium', '2026-11-29T11:05:00', 'Нужно завести учётную запись и выдать права менеджера продаж.'),
  build(4, 'Обновить реквизиты в счёте', 'ООО «Лайт»', 'waiting', 'low', '2026-11-28T16:20:00', 'Изменился расчётный счёт, просим обновить шаблон счёта и акта.'),
  build(5, 'Настроить уведомления на почту', 'ООО «Домус»', 'resolved', 'low', '2026-11-27T10:00:00', 'Письма о смене статуса заявок не приходят на корпоративный адрес.'),
  build(6, 'Ошибка при выгрузке в Excel', 'ЗАО «Техно»', 'new', 'high', '2026-11-30T12:30:00', 'При экспорте списка заявок файл скачивается пустым.'),
  build(7, 'Медленно загружается дашборд', 'ООО «Вектор»', 'in_progress', 'medium', '2026-11-28T09:45:00', 'Главная страница открывается более 15 секунд в часы пиковой нагрузки.'),
  build(8, 'Восстановить доступ к архиву', 'ИП Громов', 'waiting', 'high', '2026-11-26T15:10:00', 'Сотрудник удалил папку с договорами, требуется восстановление из резервной копии.'),
  build(9, 'Добавить поле «Регион» в карточку клиента', 'ООО «Лайт»', 'new', 'low', '2026-12-01T08:50:00', 'Просим добавить обязательное поле «Регион» и фильтр по нему.'),
  build(10, 'Двойное списание по тарифу', 'АО «Северсталь-Сервис»', 'in_progress', 'critical', '2026-12-01T10:25:00', 'В личном кабинете отображаются два платежа за один период.'),
  build(11, 'Не приходит SMS с кодом подтверждения', 'ООО «Домус»', 'resolved', 'medium', '2026-11-25T13:35:00', 'Коды подтверждения не доставляются абонентам одного из операторов.'),
  build(12, 'Настроить интеграцию с телефонией', 'ЗАО «Техно»', 'waiting', 'medium', '2026-11-27T17:00:00', 'Нужна связка звонков с карточками клиентов в системе.'),
  build(13, 'Старая версия мобильного приложения', 'ООО «Вектор»', 'closed', 'low', '2026-11-20T09:00:00', 'Часть сотрудников использует устаревшую версию приложения без новых функций.'),
  build(14, 'Некорректный расчёт SLA', 'ИП Громов', 'closed', 'high', '2026-11-18T11:15:00', 'Время реакции считается без учёта рабочего календаря компании.')
]
