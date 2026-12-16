<script setup lang="ts">
interface Notification { id: string; requestId: string | null; message: string; createdAt: string }
useHead({ title: 'Уведомления — WorkFlow' })
const { data, error, status, refresh } = await useFetch<Notification[]>('/api/notifications')
</script>
<template><div class="page"><h1>Уведомления</h1><StateBlock v-if="status === 'pending'" kind="loading"/><StateBlock v-else-if="error" kind="error" @retry="refresh"/><StateBlock v-else-if="!data?.length" kind="empty" title="Уведомлений пока нет"/><ul v-else class="stack"><li v-for="item in data" :key="item.id" class="card"><NuxtLink v-if="item.requestId" :to="`/requests/${item.requestId}`">{{ item.message }}</NuxtLink><span v-else>{{ item.message }}</span></li></ul></div></template>
