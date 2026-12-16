<script setup lang="ts">
import type { Priority, Status } from '~/types'

const status = defineModel<Status | ''>('status', { default: '' })
const priority = defineModel<Priority | ''>('priority', { default: '' })
const dirty = computed(() => !!status.value || !!priority.value)

function reset() {
  status.value = ''
  priority.value = ''
}
</script>

<template>
  <form class="filters" role="search" aria-label="Фильтры заявок" @submit.prevent @keydown.esc="reset">
    <div class="field">
      <label for="f-status">Статус</label>
      <select id="f-status" v-model="status" class="select">
        <option value="">Все статусы</option>
        <option v-for="o in statusOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
      </select>
    </div>
    <div class="field">
      <label for="f-priority">Приоритет</label>
      <select id="f-priority" v-model="priority" class="select">
        <option value="">Все приоритеты</option>
        <option v-for="o in priorityOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
      </select>
    </div>
    <BaseButton variant="ghost" :disabled="!dirty" @click="reset">Сбросить</BaseButton>
  </form>
</template>
