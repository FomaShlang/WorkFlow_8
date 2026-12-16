<script setup lang="ts">
import type { ApiRequestPage, ApiUser, ApiCustomer, ApiCategory } from '~/types/api'
import type { LocationQueryValue } from 'vue-router'
useHead({ title: 'Заявки — WorkFlow' })
const route = useRoute(), router = useRouter()
const one = (v: LocationQueryValue | LocationQueryValue[]) => typeof v === 'string' ? v : ''
const queryValue = (key: string) => one(route.query[key] ?? null)
const search = ref(queryValue('search'))
let searchTimer: ReturnType<typeof setTimeout> | undefined
watch(() => queryValue('search'), v => { clearTimeout(searchTimer); if (v !== search.value) search.value = v })
onScopeDispose(() => clearTimeout(searchTimer))
function setQuery(key: string, value: string, resetPage = true) {
  const next = { ...route.query, [key]: value || undefined, ...(resetPage ? { page: undefined } : {}) }
  router.replace({ query: next })
}
function onSearchInput(event: Event) {
  search.value = (event.target as HTMLInputElement).value
  clearTimeout(searchTimer)
  const value = search.value
  searchTimer = setTimeout(() => { if (value !== queryValue('search')) setQuery('search', value) }, 400)
}
const status = computed({ get: () => queryValue('status'), set: v => setQuery('status', v) })
const priority = computed({ get: () => queryValue('priority'), set: v => setQuery('priority', v) })
const sort = computed({ get: () => queryValue('sort') || 'recent', set: v => setQuery('sort', v === 'recent' ? '' : v) })
const page = computed({ get: () => Math.max(1, Number.parseInt(queryValue('page'), 10) || 1), set: v => setQuery('page', v > 1 ? String(v) : '', false) })
const params = computed(() => ({ search: queryValue('search'), status: status.value, priority: priority.value, sort: sort.value, page: page.value, pageSize: 8 }))
const { data, status: fetchStatus, error, refresh } = await useFetch<ApiRequestPage>('/api/requests', { key: computed(() => `requests:${JSON.stringify(params.value)}`), query: params })
const { data: users, error: usersError, refresh: refreshUsers } = await useFetch<ApiUser[]>('/api/users')
const { data: customers, error: customersError, refresh: refreshCustomers } = await useFetch<ApiCustomer[]>('/api/customers')
const { data: categories, error: categoriesError, refresh: refreshCategories } = await useFetch<ApiCategory[]>('/api/categories')
const failed = computed(() => error.value || usersError.value || customersError.value || categoriesError.value)
const errorText = useApiError(failed)
const visible = computed(() => (data.value?.items ?? []).map(mapRequest))
const pages = computed(() => Math.max(1, Math.ceil((data.value?.total ?? 0) / 8)))
const modalOpen = ref(false)
const preferences = usePreferencesStore()
async function retry() { await Promise.all([refresh(), refreshUsers(), refreshCustomers(), refreshCategories()]) }
function reset() { clearTimeout(searchTimer); search.value = ''; router.replace({ query: {} }) }
</script>
<template>
  <div class="page">
    <div><h1>Рабочий день под контролем</h1><p class="muted">Заявки, исполнители и приоритеты в одном списке</p></div>
    <StatsGrid />
    <section class="stack" aria-labelledby="req-title">
      <div class="section-head"><h2 id="req-title">Заявки</h2><BaseButton @click="modalOpen = true">Создать заявку</BaseButton></div>
      <label><input type="checkbox" :checked="preferences.compact" @change="preferences.setCompact(($event.target as HTMLInputElement).checked)"> Компактная таблица</label>
      <form class="filters" role="search" @submit.prevent>
        <div class="field"><label for="search">Поиск</label><input id="search" :value="search" class="input" @input="onSearchInput" placeholder="Тема, клиент или номер"></div>
        <div class="field"><label for="status">Статус</label><select id="status" v-model="status" class="select"><option value="">Все статусы</option><option v-for="o in statusOptions" :key="o.value" :value="o.value">{{ o.label }}</option></select></div>
        <div class="field"><label for="priority">Приоритет</label><select id="priority" v-model="priority" class="select"><option value="">Все приоритеты</option><option v-for="o in priorityOptions" :key="o.value" :value="o.value">{{ o.label }}</option></select></div>
        <div class="field"><label for="sort">Сортировка</label><select id="sort" v-model="sort" class="select"><option value="recent">Сначала обновлённые</option><option value="oldest">Сначала старые</option><option value="title">По названию</option></select></div>
        <BaseButton variant="ghost" @click="reset">Сбросить</BaseButton>
      </form>
      <StateBlock v-if="fetchStatus === 'pending'" kind="loading" />
      <StateBlock v-else-if="failed" kind="error" :text="errorText" @retry="retry" />
      <StateBlock v-else-if="!visible.length" kind="empty" :title="page > 1 ? 'На этой странице нет заявок' : 'Заявки не найдены'"><BaseButton variant="ghost" @click="reset">Сбросить фильтры</BaseButton></StateBlock>
      <template v-else><RequestTable :items="visible" :class="{ 'compact-requests': preferences.compact }" /><AppPagination v-model="page" :pages="pages" :total="data?.total ?? 0" /></template>
    </section>
    <CreateRequestModal v-model:open="modalOpen" />
  </div>
</template>
