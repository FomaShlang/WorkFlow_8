import { defineStore } from 'pinia'
export const usePreferencesStore = defineStore('preferences', {
  state: () => ({ compact: false }),
  actions: { setCompact(value: boolean) { this.compact = value } }
})
