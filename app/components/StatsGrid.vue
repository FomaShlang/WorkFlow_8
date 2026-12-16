<script setup lang="ts">
interface Stats {total:number;inProgress:number;urgent:number;resolved:number}
const {data,error,refresh,status}=await useFetch<Stats>('/api/requests/stats')
</script>
<template><StateBlock v-if="status === 'pending'" kind="loading"/><StateBlock v-else-if="error" kind="error" @retry="refresh"/><div v-else-if="data" class="grid grid--stats"><StatCard label="Всего заявок" :value="data.total" hint="За всё время"/><StatCard label="В работе" :value="data.inProgress" hint="Активные сейчас"/><StatCard label="Требуют внимания" :value="data.urgent" hint="Высокий и критичный"/><StatCard label="Решено" :value="data.resolved" hint="Решённые и закрытые"/></div></template>
