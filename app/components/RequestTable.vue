<script setup lang="ts">
import type { SupportRequest } from '~/types'
defineProps<{ items: SupportRequest[] }>()
</script>

<template>
  <ul class="request-list" aria-label="Список заявок">
    <li v-for="item in items" :key="item.id"><RequestCard :request="item" /></li>
  </ul>
</template>
