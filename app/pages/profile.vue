<script setup lang="ts">
interface User {name:string;email:string;role:string}
useHead({title:'Профиль — WorkFlow'})
const {data:user,error,refresh,status}=await useFetch<User>('/api/auth/me')
const labels:Record<string,string>={client:'Клиент',operator:'Оператор',agent:'Исполнитель',admin:'Администратор'}
</script>
<template><div class="page"><h1>Профиль</h1><StateBlock v-if="status === 'pending'" kind="loading"/><StateBlock v-else-if="error" kind="error" @retry="refresh"/><section v-else-if="user" class="card stack"><h2>{{ user.name }}</h2><p>{{ user.email }}</p><p>{{ labels[user.role] ?? user.role }}</p></section></div></template>
