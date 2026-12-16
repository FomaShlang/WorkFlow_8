import type { Ref } from 'vue'
export function useDebounce<T>(source: Ref<T>, delay = 400) {
  const result = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(source, value => { clearTimeout(timer); timer = setTimeout(() => { result.value = value }, delay) })
  onScopeDispose(() => clearTimeout(timer))
  return result
}
