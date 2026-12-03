import type { APIRoute } from 'astro'
import { localePath, locales } from '../i18n'

// Absolute URLs only exist when SITE_URL is set (docs/deploy.md); else an empty urlset.
export const GET: APIRoute = ({ site }) => {
  const alts = site
    ? locales
        .map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${new URL(localePath(l), site).href}"/>`)
        .join('\n')
    : ''
  const urls = site
    ? locales.map((l) => `  <url>\n    <loc>${new URL(localePath(l), site).href}</loc>\n${alts}\n  </url>`).join('\n')
    : ''
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
