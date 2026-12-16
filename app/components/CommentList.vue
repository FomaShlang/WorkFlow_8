<script setup lang="ts">
import type { RequestComment } from '~/types'
defineProps<{ comments: RequestComment[] }>()
</script>

<template>
  <p v-if="!comments.length" class="muted">Комментариев пока нет.</p>
  <ul v-else class="stack">
    <li v-for="c in comments" :key="c.id" class="comment">
      <span class="avatar" aria-hidden="true">{{ initials(c.author) }}</span>
      <div>
        <div class="comment__head">
          <strong>{{ c.author }}</strong>
          <span class="muted" style="font-size:12px">{{ c.role }} · {{ formatDateTime(c.at) }}</span>
        </div>
        <p class="comment__text">{{ c.text }}</p>
      </div>
    </li>
  </ul>
</template>
