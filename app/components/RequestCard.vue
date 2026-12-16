<script setup lang="ts">
import type { SupportRequest } from '~/types'
defineProps<{ request: SupportRequest }>()
</script>

<template>
  <article class="work-item">
    <div class="work-item__main">
      <span class="work-item__number">{{ request.number }}</span>
      <h3><NuxtLink :to="`/requests/${request.id}`" class="work-item__link">{{ request.title }}</NuxtLink></h3>
      <dl class="work-item__people">
        <div><dt>Клиент</dt><dd>{{ request.client }}</dd></div>
        <div><dt>Исполнитель</dt><dd>{{ request.assignee }}</dd></div>
      </dl>
    </div>
    <div class="work-item__details">
      <div class="work-item__badges"><StatusBadge :status="request.status" /><PriorityBadge :priority="request.priority" /></div>
      <p class="muted">Обновлено: {{ formatDateTime(request.updatedAt) }}</p>
    </div>
  </article>
</template>
