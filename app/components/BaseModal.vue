<script setup lang="ts">
const props = defineProps<{ open: boolean; title: string }>()
const emit = defineEmits<{ close: [] }>()

const dialog = ref<HTMLElement | null>(null)
let previous: HTMLElement | null = null
const focusable = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
const titleId = useId()

watch(() => props.open, async (isOpen) => {
  if (isOpen) {
    previous = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    await nextTick()
    const el = dialog.value?.querySelector<HTMLElement>('[data-autofocus]') ?? dialog.value?.querySelector<HTMLElement>(focusable)
    el?.focus()
  } else {
    document.body.style.overflow = ''
    previous?.focus()
  }
})

onBeforeUnmount(() => { document.body.style.overflow = '' })

/** Esc закрывает, Tab зациклен внутри окна (focus trap) */
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.stopPropagation()
    emit('close')
    return
  }
  if (e.key !== 'Tab' || !dialog.value) return
  const els = Array.from(dialog.value.querySelectorAll<HTMLElement>(focusable))
  if (!els.length) return
  const first = els[0]!
  const last = els[els.length - 1]!
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="overlay" @mousedown.self="emit('close')" @keydown="onKeydown">
      <div ref="dialog" class="modal" role="dialog" aria-modal="true" :aria-labelledby="titleId">
        <div class="modal__head">
          <h2 :id="titleId">{{ title }}</h2>
          <button type="button" class="btn btn--ghost btn--sm" aria-label="Закрыть окно" @click="emit('close')">✕</button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
