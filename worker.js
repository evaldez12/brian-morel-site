/*
  Cloudflare Worker entry point.
  Static pages and assets are served straight from the assets store (free, unlimited).
  Only /api/*, /sitemap.xml and /robots.txt run this code. Lead form posts go to functions/api/lead.js.
  The same lead.js file also works on Cloudflare Pages, so either setup is supported.
*/
import { onRequestPost } from './functions/api/lead.js';

// Public pages listed in the sitemap. The thank-you page and the preview versions stay out.
const PUBLIC_PAGES = ['/', '/funding/', '/giveaway/', '/giveaway/rules/', '/partners/', '/privacy/', '/terms/', '/sms-terms/'];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/lead') {
      if (request.method === 'POST') {
        return onRequestPost({ request, env, waitUntil: (p) => ctx.waitUntil(p) });
      }
      return new Response(JSON.stringify({ ok: false, error: 'method_not_allowed' }), {
        status: 405, headers: { 'Content-Type': 'application/json' },
      });
    }
    // Sitemap built from whatever domain the site runs on, so it never needs editing.
    if (url.pathname === '/sitemap.xml') {
      const today = new Date().toISOString().slice(0, 10);
      const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + PUBLIC_PAGES.map((p) => `  <url><loc>${url.origin}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')
        + '\n</urlset>\n';
      return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
    }
    // Search engines stay blocked until SITE_LIVE is "true" in wrangler.jsonc (flip it at launch).
    if (url.pathname === '/robots.txt') {
      const live = String(env.SITE_LIVE) === 'true';
      const txt = live
        ? `User-agent: *\nAllow: /\nDisallow: /thank-you/\nDisallow: /api/\n\nSitemap: ${url.origin}/sitemap.xml\n`
        : 'User-agent: *\nDisallow: /\n';
      return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    return env.ASSETS.fetch(request);
  },
};
