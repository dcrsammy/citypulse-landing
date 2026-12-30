// Listing data for the public place pages, read from the CityPulse API.
// Only places the API shows publicly appear here: live, approved, from an approved vendor.
// Answers are cached at Cloudflare's edge: served fresh for 10 minutes, then served from cache
// while a fresh copy loads in the background, so a sleeping API server never makes a page slow.

export const API = 'https://citypulse-api-zr8t.onrender.com';
export const SITE = 'https://city-pulse.live';
export const APP = 'https://app.city-pulse.live';

const FRESH_SECONDS = 600;          // after this, refresh in the background
const KEEP_SECONDS = 7 * 86400;     // how long a copy may be served while the API is unreachable
const API_TIMEOUT_MS = 50000;       // the API's free server can take ~50 s to wake

export class ApiDown extends Error {}

export const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
    .replace(/-+$/g, '') || 'place';

export const safeDecode = (s) => { try { return decodeURIComponent(String(s || '')); } catch { return String(s || ''); } };

const cacheKey = (path) => new Request(`${SITE}/__api-cache${path}`);

async function store(path, data) {
  try {
    await caches.default.put(cacheKey(path), new Response(JSON.stringify(data), {
      headers: {
        'content-type': 'application/json',
        'cache-control': `public, max-age=${KEEP_SECONDS}`,
        'x-stored-at': String(Date.now()),
      },
    }));
  } catch { /* no edge cache here (e.g. a preview address): just carry on */ }
}

async function fromApi(path) {
  let res;
  try {
    res = await fetch(API + path, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(API_TIMEOUT_MS) });
  } catch (e) {
    throw new ApiDown(`API unreachable: ${e.message}`);
  }
  if (res.status === 404) {
    const gone = { notFound: true };
    await store(path, gone);
    return gone;
  }
  if (!res.ok) throw new ApiDown(`API answered ${res.status}`);
  const data = await res.json();
  await store(path, data);
  return data;
}

export async function getJSON(path, ctx) {
  let hit = null;
  try { hit = await caches.default.match(cacheKey(path)); } catch { /* no edge cache */ }
  if (hit) {
    const age = (Date.now() - Number(hit.headers.get('x-stored-at') || 0)) / 1000;
    if (age >= FRESH_SECONDS) ctx.waitUntil(fromApi(path).catch(() => {}));
    return hit.json();
  }
  return fromApi(path);
}

// Every public stay, each with a stable address: /stays/<city>/<name>.
// Two places with the same name in one city: the newer one gets part of its id added.
export async function allStays(ctx) {
  const byId = new Map();
  for (let offset = 0; offset < 2000; offset += 100) {
    const data = await getJSON(`/api/properties?limit=100&offset=${offset}`, ctx);
    const rows = Array.isArray(data.properties) ? data.properties : [];
    rows.forEach((p) => p && p.id && byId.set(p.id, p));
    if (rows.length < 100) break;
  }
  const list = [...byId.values()].sort((a, b) =>
    String(a.created_at || '').localeCompare(String(b.created_at || '')) || String(a.id).localeCompare(String(b.id)));
  const used = new Set();
  for (const p of list) {
    p.cityName = (p.city || '').trim() || 'Nigeria';
    p.citySlug = slugify(p.cityName);
    let slug = slugify(p.name);
    if (used.has(`${p.citySlug}/${slug}`)) slug = `${slug}-${String(p.id).slice(0, 6)}`;
    used.add(`${p.citySlug}/${slug}`);
    p.slug = slug;
    p.path = `/stays/${p.citySlug}/${slug}`;
  }
  return list;
}

export const stayDetail = (id, ctx) => getJSON(`/api/properties/${encodeURIComponent(id)}`, ctx);

export const cities = (stays) => {
  const map = new Map();
  for (const p of stays) {
    if (!map.has(p.citySlug)) map.set(p.citySlug, { slug: p.citySlug, name: p.cityName, stays: [] });
    map.get(p.citySlug).stays.push(p);
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
};
