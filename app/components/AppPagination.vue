<script setup lang="ts">
const page = defineModel<number>({ required: true })
const props = defineProps<{ pages: number; total: number }>()
const visiblePages = computed(() => {
  const last = Math.max(1, props.pages)
  const first = Math.max(1, Math.min(page.value - 2, last - 4))
  return Array.from({ length: Math.min(5, last) }, (_, index) => first + index)
})
</script>

<template>
  <nav class="pagination" aria-label="Страницы заявок">
    <span class="muted">Всего заявок: {{ total }}</span>
    <div class="pagination__pages">
      <BaseButton variant="ghost" size="sm" :disabled="page <= 1" @click="page--">Назад</BaseButton>
      <BaseButton v-for="number in visiblePages" :key="number" size="sm" :variant="number === page ? 'primary' : 'ghost'" :aria-current="number === page ? 'page' : undefined" :aria-label="`Страница ${number}`" @click="page = number">{{ number }}</BaseButton>
      <BaseButton variant="ghost" size="sm" :disabled="page >= pages" @click="page++">Вперёд</BaseButton>
    </div>
  </nav>
</template>
