const dt = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow'
})
const d = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'Europe/Moscow' })

export const formatDateTime = (iso: string) => dt.format(new Date(iso))
export const formatDate = (iso: string) => d.format(new Date(iso))
export const initials = (name: string) => name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()
