export default defineEventHandler((event) => {
  const configured = useRuntimeConfig(event).public.siteUrl
  if (!configured) throw createError({ statusCode: 503, statusMessage: 'NUXT_PUBLIC_SITE_URL is not configured' })
  let origin: string
  try { const url = new URL(configured); if (!['http:', 'https:'].includes(url.protocol)) throw new Error(); origin = url.origin } catch { throw createError({ statusCode: 500, statusMessage: 'Invalid NUXT_PUBLIC_SITE_URL' }) }
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/faq', '/help', '/articles/requests'].map(path => `<url><loc>${origin.replace(/&/g, '&amp;')}${path}</loc></url>`).join('')}</urlset>`
})
