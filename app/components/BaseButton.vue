<script setup lang="ts">
const props = withDefaults(defineProps<{
  variant?: 'primary' | 'ghost'
  size?: 'md' | 'sm'
  to?: string
  type?: 'button' | 'submit'
  disabled?: boolean
}>(), { variant: 'primary', size: 'md', type: 'button' })

const classes = computed(() => ['btn', { 'btn--ghost': props.variant === 'ghost', 'btn--sm': props.size === 'sm' }])
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="classes"><slot /></NuxtLink>
  <button v-else :type="type" :class="classes" :disabled="disabled"><slot /></button>
</template>
