<script setup lang="ts">
import type { Priority } from '~/types'
defineProps<{ priority: Priority }>()
</script>

<template>
  <span class="badge" :class="`badge--${priority}`">{{ priorityLabels[priority] }}</span>
</template>
