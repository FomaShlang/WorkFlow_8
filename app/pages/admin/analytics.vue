<script setup lang="ts">
interface Analytics { statuses: { status: string; total: number }[]; agents: { id: string; name: string; total: number }[]; sla: { priority: string; total: number; overdue: number }[] }
useHead({ title: 'Аналитика — WorkFlow' })
const { data, error, status, refresh } = await useFetch<Analytics>('/api/admin/analytics')
</script>
<template>
  <div class="page">
    <h1>Аналитика</h1>
    <StateBlock v-if="status === 'pending'" kind="loading" />
    <StateBlock v-else-if="error" kind="error" @retry="refresh" />
    <template v-else-if="data">
      <section class="card stack"><h2>Статусы</h2><p v-for="row in data.statuses" :key="row.status">{{ row.status }}: {{ row.total }}</p></section>
      <section class="card stack"><h2>Загрузка исполнителей</h2><p v-for="row in data.agents" :key="row.id">{{ row.name }}: {{ row.total }}</p></section>
      <section class="card stack"><h2>Активные заявки старше срока SLA</h2><p v-for="row in data.sla" :key="row.priority">{{ row.priority }}: {{ row.overdue }} из {{ row.total }}</p><p class="muted">Показатель сравнивает возраст открытой заявки с настроенным сроком; время первого ответа не учитывается.</p></section>
    </template>
  </div>
</template>
