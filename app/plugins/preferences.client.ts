export default defineNuxtPlugin(() => {
  const preferences = usePreferencesStore()
  try { preferences.compact = localStorage.getItem('workflow:compact') === 'true' } catch { /* Storage may be unavailable. */ }
  preferences.$subscribe((_mutation, state) => { try { localStorage.setItem('workflow:compact', String(state.compact)) } catch { /* Keep the setting in memory. */ } })
})
