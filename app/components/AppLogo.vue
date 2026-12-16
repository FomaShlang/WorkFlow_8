<script setup lang="ts">
withDefaults(defineProps<{ size?: number; showText?: boolean }>(), { size: 28, showText: true })
</script>

<template>
  <NuxtLink to="/" class="logo" aria-label="WorkFlow — на главную" style="display:inline-flex;align-items:center;gap:10px;font-weight:700;font-size:16px">
    <svg :width="size" :height="size" viewBox="0 0 32 32" aria-hidden="true">
      <rect x="2" y="2" width="28" height="28" rx="8" fill="#125d68" />
      <path d="M8 10h16M8 16h10M8 22h13" stroke="#fff" stroke-width="2.5" stroke-linecap="round" />
    </svg>
    <span v-if="showText">WorkFlow</span>
  </NuxtLink>
</template>
