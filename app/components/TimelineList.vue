<script setup lang="ts">
import type { TimelineEvent } from '~/types'
defineProps<{ events: TimelineEvent[] }>()
</script>

<template>
  <ol class="timeline" style="list-style:none;margin:0">
    <li v-for="e in events" :key="e.id" class="timeline__item">
      <p><strong>{{ e.title }}</strong></p>
      <p v-if="e.text" class="muted">{{ e.text }}</p>
      <p class="muted" style="font-size:12px">{{ e.author }} · {{ formatDateTime(e.at) }}</p>
    </li>
  </ol>
</template>
