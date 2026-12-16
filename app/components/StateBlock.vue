<script setup lang="ts">
withDefaults(defineProps<{
  kind: 'loading' | 'empty' | 'error'
  title?: string
  text?: string
}>(), {})
defineEmits<{ retry: [] }>()
</script>

<template>
  <div v-if="kind === 'loading'" class="stack" role="status" aria-live="polite">
    <span class="sr-only">Загрузка…</span>
    <div v-for="i in 5" :key="i" class="skeleton" />
  </div>
  <div v-else class="state" :class="{ 'state--error': kind === 'error' }" :role="kind === 'error' ? 'alert' : 'status'">
    <h3>{{ title ?? (kind === 'error' ? 'Не удалось загрузить данные' : 'Ничего не найдено') }}</h3>
    <p class="muted">{{ text ?? (kind === 'error' ? 'Проверьте соединение и попробуйте снова.' : 'Измените условия фильтрации или создайте новую заявку.') }}</p>
    <div>
      <slot>
        <BaseButton v-if="kind === 'error'" @click="$emit('retry')">Повторить</BaseButton>
      </slot>
    </div>
  </div>
</template>
