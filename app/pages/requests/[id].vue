<script setup lang="ts">
import type { ApiRequest, ApiUser } from '~/types/api'
import type { Priority, Status } from '~/types'
const route = useRoute()
const id = computed(() => String(route.params.id))
const { data, status: fetchStatus, error, refresh } = await useFetch<ApiRequest>(() => `/api/requests/${encodeURIComponent(id.value)}`)
const { data: users } = await useFetch<ApiUser[]>('/api/users')
const { data: signedInUser } = await useFetch<{ role: string }>('/api/auth/me')
const canEdit = computed(() => !!signedInUser.value && signedInUser.value.role !== 'client')
const errorText = useApiError(error)
const request = computed(() => data.value ? mapRequest(data.value) : null)
interface Attachment { id: string; filename: string; contentType: string }
const { data: attachments, refresh: refreshAttachments } = await useFetch<Attachment[]>(() => `/api/requests/${encodeURIComponent(id.value)}/attachments`)
const selectedFile = ref<File | null>(null)
async function uploadAttachment() {
  if (!selectedFile.value || saving.value) return
  const body = new FormData(); body.append('file', selectedFile.value)
  saving.value = true; message.value = ''
  try { await $fetch(`/api/requests/${encodeURIComponent(id.value)}/attachments`, { method: 'POST', body }); selectedFile.value = null; await refreshAttachments() }
  catch { message.value = 'Не удалось загрузить файл. Допустимы PDF, PNG, JPEG и TXT до 5 МБ, не более пяти файлов.' }
  finally { saving.value = false }
}
const escalationReason = ref('')
const comment = ref(''), saving = ref(false), message = ref('')
const lastChange = ref<{ status?: Status; priority?: Priority } | null>(null)
useHead(() => ({ title: request.value ? `${request.value.number} ${request.value.title} — WorkFlow` : 'Заявка — WorkFlow' }))
async function change(patch: { status?: Status; priority?: Priority; assigneeId?: string | null; reason?: string }, undo = false) {
  if (!data.value || saving.value) return
  const before = structuredClone(toRaw(data.value))
  const previous = patch.status ? { status: before.status } : patch.priority ? { priority: before.priority } : null
  saving.value = true; message.value = ''
  if (patch.priority) data.value = { ...data.value, priority: patch.priority }
  try {
    data.value = await $fetch<ApiRequest>(`/api/requests/${encodeURIComponent(id.value)}`, { method: 'PATCH', body: { ...patch, version: before.version } })
    if (undo) lastChange.value = null
    else if (previous) lastChange.value = previous
  } catch (e: unknown) {
    data.value = before
    const code = (e as { statusCode?: number }).statusCode
    message.value = code === 409 ? 'Заявка изменилась или переход недопустим. Значение восстановлено; обновите страницу.' : 'Не удалось сохранить изменение. Предыдущее значение восстановлено.'
  } finally { saving.value = false }
}
async function submitComment() {
  const text = comment.value.trim()
  if (!text || saving.value) return
  saving.value = true; message.value = ''
  try { data.value = await $fetch<ApiRequest>(`/api/requests/${encodeURIComponent(id.value)}/comments`, { method: 'POST', body: { text } }); comment.value = '' } catch { message.value = 'Не удалось отправить комментарий. Попробуйте снова.' } finally { saving.value = false }
}
function onStatus(e: Event) { const status = (e.target as HTMLSelectElement).value as Status; if (status === 'escalated' && !escalationReason.value.trim()) { message.value = 'Укажите причину эскалации до изменения статуса.'; (e.target as HTMLSelectElement).value = data.value?.status ?? ''; return }; void change({ status, reason: status === 'escalated' ? escalationReason.value : undefined }) }
</script>

<template>
  <div class="page">
    <nav class="breadcrumbs" aria-label="Хлебные крошки">
      <NuxtLink to="/dashboard">Обзор</NuxtLink><span aria-hidden="true">/</span>
      <NuxtLink to="/requests">Заявки</NuxtLink><span aria-hidden="true">/</span>
      <span aria-current="page">{{ request?.number ?? id }}</span>
    </nav>

    <StateBlock v-if="fetchStatus === 'pending'" kind="loading" />
    <StateBlock v-else-if="error && error.statusCode !== 404" kind="error" :text="errorText" @retry="refresh" />
    <StateBlock v-else-if="!request" kind="error" title="Заявка не найдена" text="Возможно, она была удалена или ссылка неверна.">
      <BaseButton to="/requests">К списку заявок</BaseButton>
    </StateBlock>

    <template v-else>
      <header class="stack">
        <h1>{{ request.title }}</h1>
        <div class="req-card__badges">
          <StatusBadge :status="request.status" />
          <PriorityBadge :priority="request.priority" />
        </div>
      </header>

      <section class="card stack" aria-label="Сведения о заявке">
        <p v-if="message" role="alert">{{ message }}</p>
        <BaseButton v-if="lastChange && canEdit" :disabled="saving" variant="ghost" @click="change(lastChange, true)">Отменить последнее изменение</BaseButton>
        <dl class="meta-grid" style="margin:0">
          <div class="meta"><dt>Клиент</dt><dd>{{ request.client }}</dd></div>
          <div class="meta"><dt>Исполнитель</dt><dd>{{ request.assignee }}</dd></div>
          <div class="meta"><dt>Создана</dt><dd>{{ formatDate(request.createdAt) }}</dd></div>
          <div class="meta"><dt>Обновлена</dt><dd>{{ formatDateTime(request.updatedAt) }}</dd></div>
        </dl>
        <p>{{ request.description }}</p>
        <div v-if="canEdit" class="field" style="max-width:240px">
          <label for="escalation-reason">Причина эскалации</label><input id="escalation-reason" v-model="escalationReason" class="input" placeholder="Заполните для эскалации"><label for="d-status">Изменить статус</label>
          <select id="d-status" :disabled="saving" class="select" :value="request.status" @change="onStatus">
            <option v-for="o in statusOptions" :key="o.value" :value="o.value" :selected="o.value === request.status">{{ o.label }}</option>
          </select>
        </div>
        <div v-if="canEdit" class="field"><label for="d-priority">Приоритет</label><select id="d-priority" class="select" :disabled="saving" :value="request.priority" @change="change({ priority: ($event.target as HTMLSelectElement).value as Priority })"><option v-for="o in priorityOptions" :key="o.value" :value="o.value" :selected="o.value === request.priority">{{ o.label }}</option></select></div>
        <div v-if="canEdit" class="field"><label for="d-assignee">Исполнитель</label><select id="d-assignee" class="select" :disabled="saving" @change="change({ assigneeId: ($event.target as HTMLSelectElement).value || null })"><option value="">Выберите исполнителя</option><option v-for="u in users" :key="u.id" :value="u.id" :selected="u.name === request.assignee">{{ u.name }}</option></select></div>
      </section>

      <section class="card stack"><h2>Вложения</h2><ul><li v-for="file in attachments" :key="file.id"><a :href="`/api/requests/${encodeURIComponent(id)}/attachments/${encodeURIComponent(file.id)}`">{{ file.filename }}</a></li></ul><form class="field" @submit.prevent="uploadAttachment"><label for="attachment">Добавить файл (до 5 МБ)</label><input id="attachment" type="file" accept="image/png,image/jpeg,application/pdf,text/plain" @change="selectedFile = ($event.target as HTMLInputElement).files?.[0] ?? null"><BaseButton type="submit" :disabled="saving || !selectedFile">Загрузить</BaseButton></form></section>
      <div class="two-col">
        <section class="card stack" aria-labelledby="tl-title">
          <h2 id="tl-title">История</h2>
          <TimelineList :events="request.timeline" />
        </section>

        <section class="card stack" aria-labelledby="cm-title">
          <h2 id="cm-title">Комментарии</h2>
          <CommentList :comments="request.comments" />
          <form class="stack" @submit.prevent="submitComment">
            <div class="field">
              <label for="c-text">Новый комментарий</label>
              <textarea id="c-text" v-model="comment" class="textarea" placeholder="Напишите ответ или уточнение" />
            </div>
            <div><BaseButton type="submit" :disabled="saving || !comment.trim()">Отправить</BaseButton></div>
          </form>
        </section>
      </div>
    </template>
  </div>
</template>
