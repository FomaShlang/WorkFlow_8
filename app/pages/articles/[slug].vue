<script setup lang="ts">
definePageMeta({layout:'public'})
const route=useRoute()
if(route.params.slug !== 'requests') throw createError({statusCode:404,statusMessage:'Статья не найдена'})
useSeoMeta({title:'Как работать с заявками — WorkFlow',description:'Создание и отслеживание заявок в WorkFlow.',ogTitle:'Как работать с заявками — WorkFlow',ogDescription:'Создание и отслеживание обращений.'})
</script>
<template><article class="page"><h1>Как работать с заявками</h1><p>Войдите в систему и откройте список заявок. Используйте поиск и фильтры, чтобы найти нужное обращение.</p><p>В карточке заявки можно просмотреть её статус, исполнителя и комментарии.</p><NuxtLink to="/help">Вернуться в центр помощи</NuxtLink></article></template>
