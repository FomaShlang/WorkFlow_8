<script setup lang="ts">
const props = defineProps<{ variant: 'app' | 'public' }>()
const route = useRoute()
const { data: signedInUser } = await useFetch<{name:string}>('/api/auth/me', { immediate: props.variant === 'app' })
async function logout() { await $fetch('/api/auth/logout', { method: 'POST' }); await clearNuxtData(); await navigateTo('/login') }
const menuOpen = ref(false)
const nav = ref<HTMLElement | null>(null)
const burger = ref<HTMLButtonElement | null>(null)

const links = computed(() => props.variant === 'app'
  ? [{ to: '/dashboard', label: 'Обзор' }, { to: '/requests', label: 'Заявки' }, { to: '/notifications', label: 'Уведомления' }, { to: '/profile', label: 'Профиль' }]
  : [{ to: '/', label: 'Главная' }, { to: '/login', label: 'Войти' }])

watch(() => route.fullPath, () => { menuOpen.value = false })

/** Навигация по меню с клавиатуры: стрелки, Home/End, Esc закрывает мобильное меню */
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false
    burger.value?.focus()
    return
  }
  const items = Array.from(nav.value?.querySelectorAll<HTMLElement>('a') ?? [])
  const i = items.indexOf(document.activeElement as HTMLElement)
  if (i < 0 || !items.length) return
  const last = items.length - 1
  const next: Record<string, number> = {
    ArrowRight: i === last ? 0 : i + 1, ArrowDown: i === last ? 0 : i + 1,
    ArrowLeft: i === 0 ? last : i - 1, ArrowUp: i === 0 ? last : i - 1,
    Home: 0, End: last
  }
  if (e.key in next) {
    e.preventDefault()
    items[next[e.key]!]?.focus()
  }
}
</script>

<template>
  <header class="header" @keydown="onKeydown">
    <div class="container header__inner">
      <AppLogo />
      <button
        ref="burger" class="burger" type="button" :aria-expanded="menuOpen" aria-controls="main-menu"
        aria-label="Меню" @click="menuOpen = !menuOpen"
      >
        <span aria-hidden="true">{{ menuOpen ? '✕' : '☰' }}</span>
      </button>
      <div id="main-menu" class="header__menu" :class="{ 'is-open': menuOpen }">
        <nav ref="nav" class="nav" aria-label="Основная навигация">
          <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="nav__link">{{ l.label }}</NuxtLink>
        </nav>
        <div v-if="variant === 'app'" class="header__user">
          <span class="avatar" aria-hidden="true">{{ initials(signedInUser?.name ?? '') }}</span>
          <button type="button" class="btn btn--ghost btn--sm" @click="logout">Выйти</button>
        </div>
      </div>
    </div>
  </header>
</template>
