<script setup lang="ts">
useHead({ title: 'Обзор — WorkFlow' })
const { data, status, error, refresh } = await useFetch<import('~/types/api').ApiRequestPage>('/api/requests', { query: { pageSize: 3 } })
const modalOpen = ref(false)
const latest = computed(() => (data.value?.items ?? []).map(mapRequest))
</script>

<template>
  <div class="page">
    <div>
      <h1>Обзор</h1>
      <p class="muted">Общая картина по заявкам команды</p>
    </div>

    <StatsGrid />

    <section class="stack" aria-labelledby="latest-title">
      <div class="section-head">
        <h2 id="latest-title">Последние заявки</h2>
        <BaseButton @click="modalOpen = true">Создать заявку</BaseButton>
      </div>
      <StateBlock v-if="status === 'pending'" kind="loading" />
      <StateBlock v-else-if="error" kind="error" @retry="refresh" />
      <StateBlock v-else-if="!latest.length" kind="empty" title="Заявок пока нет" />
      <RequestTable v-else :items="latest" />
    </section>

    <CreateRequestModal v-model:open="modalOpen" />
  </div>
</template>
