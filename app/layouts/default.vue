<script setup lang="ts">
</script>

<template>
  <div>
    <a class="skip-link" href="#main">К основному содержимому</a>
    <AppHeader variant="app" />
    <main id="main" tabindex="-1">
      <div class="container">
        <slot />
      </div>
    </main>
  </div>
</template>
