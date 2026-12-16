<script setup lang="ts">
defineProps<{ label: string; value: number | string; hint?: string }>()
</script>

<template>
  <div class="card stat">
    <p class="stat__label">{{ label }}</p>
    <p class="stat__value">{{ value }}</p>
    <p v-if="hint" class="stat__hint">{{ hint }}</p>
  </div>
</template>
