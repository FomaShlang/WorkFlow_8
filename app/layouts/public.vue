<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()
const canonical = computed(() => {
  try { const url = new URL(config.public.siteUrl); return ['http:', 'https:'].includes(url.protocol) ? url.origin + route.path : undefined } catch { return undefined }
})
useHead(() => ({ link: canonical.value ? [{ rel: 'canonical', href: canonical.value }] : [] }))
useSeoMeta({ ogUrl: () => canonical.value })
</script>

<template>
  <div>
    <a class="skip-link" href="#main">К основному содержимому</a>
    <AppHeader variant="public" />
    <main id="main" tabindex="-1">
      <div class="container">
        <slot />
      </div>
    </main>
    <footer class="footer">
      <div class="container footer__inner">
        <span>WorkFlow © 2026</span>
        <span>Поддержка · Политика</span>
      </div>
    </footer>
  </div>
</template>
