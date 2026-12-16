export default defineNuxtRouteMiddleware(async to => {
  if (!['/dashboard','/requests','/profile','/admin','/notifications'].some(path => to.path === path || to.path.startsWith(path + '/'))) return
  const fetcher = useRequestFetch()
  try { await fetcher('/api/auth/me') } catch { return navigateTo('/login') }
})
