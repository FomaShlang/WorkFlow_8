<script setup lang="ts">
interface Sla { priority: string; responseMinutes: number }
useHead({title:'Настройки SLA — WorkFlow'})
const { data, error, refresh } = await useFetch<Sla[]>('/api/admin/sla')
const message = ref('')
async function save(item: Sla) { try { await $fetch('/api/admin/sla',{method:'PUT',body:{priority:item.priority,responseMinutes:Number(item.responseMinutes)}}); message.value='Настройки сохранены' } catch { message.value='Не удалось сохранить настройки' } }
</script>
<template><div class="page"><h1>Настройки SLA</h1><StateBlock v-if="error" kind="error" @retry="refresh"/><form v-for="item in data" :key="item.priority" class="card field" @submit.prevent="save(item)"><label :for="item.priority">{{ item.priority }} — срок реакции, минут</label><input :id="item.priority" v-model.number="item.responseMinutes" class="input" type="number" min="1" max="525600"><BaseButton type="submit">Сохранить</BaseButton></form><p role="status">{{ message }}</p></div></template>
