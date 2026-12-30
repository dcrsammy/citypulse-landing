import { allStays, cities, SITE } from './_lib/data.js';

const PAGES = ['/', '/privacy', '/terms'];
const BUILT = '2026-12-30';
const day = (d) => { const t = new Date(d); return isNaN(t) ? BUILT : t.toISOString().slice(0, 10); };
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// /sitemap.xml: the fixed pages plus every live place, so new places are listed and removed ones drop off by themselves
export async function onRequestGet(ctx) {
  const urls = PAGES.map((p) => ({ loc: SITE + p, lastmod: BUILT }));
  let stays = [];
  try { stays = await allStays(ctx); } catch { /* API down and nothing cached: still list the fixed pages */ }
  if (stays.length) {
    const latest = (list) => list.map((p) => day(p.updated_at || p.created_at)).sort().pop() || BUILT;
    urls.push({ loc: `${SITE}/stays`, lastmod: latest(stays) });
    for (const c of cities(stays)) {
      urls.push({ loc: `${SITE}/stays/${c.slug}`, lastmod: latest(c.stays) });
      for (const p of c.stays) urls.push({ loc: SITE + p.path, lastmod: day(p.updated_at || p.created_at) });
    }
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${xmlEsc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, {
    headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': stays.length ? 'public, max-age=3600' : 'no-store' },
  });
}
