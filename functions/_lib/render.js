// HTML for the public place pages. Everything shown comes from the listing itself:
// no made-up ratings, reviews or prices. A room price the hotel hasn't confirmed shows as "Price to be confirmed".
import { SITE, APP } from './data.js';

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// JSON inside <script> must not be able to close the tag
const ld = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');

const httpUrl = (u) => (typeof u === 'string' && /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : null);

const naira = (n) => '₦' + Math.round(Number(n)).toLocaleString('en-NG');

const clip = (s, n) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
};

const TYPE_LABELS = {
  hotel: 'Hotel', apartment: 'Apartment', shortlet: 'Short-let apartment', short_let: 'Short-let apartment',
  guesthouse: 'Guest house', guest_house: 'Guest house', villa: 'Villa', hostel: 'Hostel', resort: 'Resort', lodge: 'Lodge',
};
export const typeLabel = (t) => TYPE_LABELS[String(t || '').toLowerCase()] ||
  (t ? String(t).replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase()) : 'Place to stay');

const SCHEMA_TYPES = { hotel: 'Hotel', resort: 'Resort', hostel: 'Hostel', guesthouse: 'BedAndBreakfast', guest_house: 'BedAndBreakfast' };

// Plain names only: nothing here claims more than the listing's amenity tick box says
const AMENITY_LABELS = {
  wifi: 'Wi-Fi', pool: 'Swimming pool', gym: 'Gym', parking: 'Parking', generator: 'Backup generator',
  ac: 'Air conditioning', kitchen: 'Kitchen', security: 'Security', rooftop: 'Rooftop', beach_access: 'Beach access',
  housekeeping: 'Housekeeping', elevator: 'Lift', breakfast: 'Breakfast', restaurant: 'Restaurant', bar: 'Bar',
  water: 'Running water', laundry: 'Laundry', airport_shuttle: 'Airport shuttle', tv: 'TV', spa: 'Spa',
};
const amenityLabel = (k) => AMENITY_LABELS[k] || String(k).replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

// "14:00" -> "2:00 PM"; anything else is shown as written
const clock = (t) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(t || ''));
  if (!m) return t ? String(t) : '';
  const h = Number(m[1]);
  return `${((h + 11) % 12) + 1}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
};

const paragraphs = (s) => String(s || '').split(/\n{2,}|\r\n\r\n/).map((p) => p.trim()).filter(Boolean)
  .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');

const CSS = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--black:#080810;--card:#0e0e1a;--gold:#FF3366;--gold-soft:rgba(255,51,102,.1);--gold-border:rgba(255,51,102,.25);--cyan:#00D4FF;--border:rgba(255,255,255,.08);--tx1:#fff;--tx2:rgba(255,255,255,.62);--tx3:rgba(255,255,255,.4);--surface:rgba(255,255,255,.04)}
body{font-family:'Inter',system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--black);color:var(--tx1);line-height:1.6}
a{color:inherit}
header.top{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;padding:14px 24px;background:rgba(8,8,16,.92);backdrop-filter:blur(16px);border-bottom:1px solid var(--border)}
.logo{font-size:18px;font-weight:900;text-decoration:none;letter-spacing:-.5px;display:flex;align-items:center;gap:8px}
.logo em{color:var(--gold);font-style:normal}.logo i{width:9px;height:9px;border-radius:50%;background:var(--gold);display:inline-block}
.top nav a{color:var(--tx2);text-decoration:none;font-size:14px;font-weight:600;margin-left:18px}
.top nav a:hover{color:var(--tx1)}
main{max-width:1080px;margin:0 auto;padding:24px 20px 64px}
.crumbs{font-size:13px;color:var(--tx3);margin-bottom:14px}.crumbs a{color:var(--tx2);text-decoration:none}.crumbs a:hover{text-decoration:underline}
h1{font-size:clamp(28px,4.4vw,44px);font-weight:900;letter-spacing:-1px;line-height:1.1}
h2{font-size:20px;font-weight:800;margin:36px 0 14px;letter-spacing:-.3px}
.sub{color:var(--tx2);margin-top:8px;font-size:15px}
.gallery{display:grid;grid-template-columns:2fr 1fr 1fr;grid-auto-rows:170px;gap:8px;margin:22px 0 8px;border-radius:16px;overflow:hidden}
.gallery img{width:100%;height:100%;object-fit:cover;display:block;background:var(--card)}
.gallery img:first-child{grid-row:span 2}
.more-photos{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-top:8px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent}
.more-photos img{height:110px;width:160px;object-fit:cover;border-radius:10px;flex:none;background:var(--card)}
.layout{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:36px;align-items:start}
.panel{position:sticky;top:78px;background:var(--card);border:1px solid var(--border);border-radius:16px;padding:22px;margin-top:22px}
.panel .k{font-size:12px;color:var(--tx3);text-transform:uppercase;letter-spacing:1px}
.panel .v{font-size:15px;font-weight:600;margin-bottom:12px}
.btn{display:block;text-align:center;background:var(--gold);color:#fff;text-decoration:none;font-weight:800;padding:14px 18px;border-radius:12px;margin-top:8px}
.btn:hover{filter:brightness(1.08)}
.note{font-size:12px;color:var(--tx3);margin-top:10px}
.about p{color:var(--tx2);margin-bottom:12px;font-size:16px}
.rooms{width:100%;border-collapse:collapse;font-size:15px}
.rooms th,.rooms td{text-align:left;padding:12px 10px;border-bottom:1px solid var(--border);vertical-align:top}
.rooms th{font-size:12px;color:var(--tx3);text-transform:uppercase;letter-spacing:1px;font-weight:600}
.rooms td.p{white-space:nowrap;font-weight:700}.rooms td.p span{font-weight:500;color:var(--tx3)}
.tbc{color:var(--tx2);font-weight:500}
.rooms .d{color:var(--tx3);font-size:13px;margin-top:2px}
.chips{display:flex;flex-wrap:wrap;gap:8px;list-style:none}
.chips li{background:var(--surface);border:1px solid var(--border);border-radius:100px;padding:7px 14px;font-size:14px;color:var(--tx2)}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}
.fact{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px}
.fact .k{font-size:12px;color:var(--tx3);text-transform:uppercase;letter-spacing:1px}.fact .v{font-weight:600}
.review{border-bottom:1px solid var(--border);padding:12px 0}.review b{font-weight:700}.review p{color:var(--tx2)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}
.card{background:var(--card);border:1px solid var(--border);border-radius:14px;overflow:hidden;text-decoration:none;display:block}
.card img,.card .ph{width:100%;height:160px;object-fit:cover;display:block;background:var(--surface)}
.card div{padding:12px 14px}.card b{display:block;font-size:16px}.card span{color:var(--tx3);font-size:13px}
.card:hover{border-color:var(--gold-border)}
.lead{color:var(--tx2);max-width:640px;margin-top:10px}
footer{border-top:1px solid var(--border);padding:28px 20px;text-align:center;color:var(--tx3);font-size:13px}
footer a{color:var(--tx2);text-decoration:none;margin:0 6px}
@media(max-width:860px){.layout{grid-template-columns:1fr}.panel{position:static}.gallery{grid-template-columns:1fr 1fr;grid-auto-rows:120px}.gallery img:first-child{grid-column:span 2;grid-row:span 2}}
@media(max-width:520px){header.top{padding:12px 16px}.top nav a{margin-left:12px}.rooms th:nth-child(2),.rooms td:nth-child(2){display:none}}
`;

export function page({ title, description, canonical, image, imageAlt, jsonLd, body, noindex = false, status = 200 }) {
  const img = httpUrl(image) || `${SITE}/img/og-image.jpg`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<meta name="theme-color" content="#080810">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CityPulse NG">
<meta property="og:locale" content="en_NG">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">` : ''}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:alt" content="${esc(imageAlt || title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(img)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
${(jsonLd || []).map((o) => `<script type="application/ld+json">${ld(o)}</script>`).join('\n')}
<style>${CSS}</style>
</head>
<body>
<header class="top">
  <a class="logo" href="/"><i></i>City<em>Pulse</em></a>
  <nav><a href="/stays">Places to stay</a><a href="${APP}">Open the app</a></nav>
</header>
<main>
${body}
</main>
<footer>
  <p><a href="/">CityPulse NG</a>·<a href="/stays">Places to stay</a>·<a href="/privacy">Privacy</a>·<a href="/terms">Terms</a>·<a href="mailto:hello@city-pulse.live">hello@city-pulse.live</a></p>
  <p style="margin-top:10px">© ${new Date().getUTCFullYear()} CityPulse NG</p>
</footer>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': status === 200 ? 'public, max-age=300' : 'no-store',
      ...(noindex ? { 'x-robots-tag': 'noindex' } : {}),
    },
  });
}

const crumbs = (items) => {
  const html = `<nav class="crumbs" aria-label="Breadcrumb">${items.map((c, i) =>
    i < items.length - 1 ? `<a href="${esc(c.path)}">${esc(c.name)}</a> › ` : `<span>${esc(c.name)}</span>`).join('')}</nav>`;
  const json = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE + c.path })),
  };
  return { html, json };
};

const card = (p) => {
  const img = httpUrl(p.cover_image) || httpUrl((p.images || [])[0]);
  const area = [p.neighbourhood && p.neighbourhood !== p.cityName ? p.neighbourhood : null, p.cityName].filter(Boolean).join(', ');
  return `<a class="card" href="${esc(p.path)}">${img ? `<img src="${esc(img)}" alt="${esc(p.name)}" loading="lazy">` : '<span class="ph"></span>'}
<div><b>${esc(p.name)}</b><span>${esc(typeLabel(p.type))} · ${esc(area)}</span></div></a>`;
};

export const appLink = (id) => `${APP}/?stay=${encodeURIComponent(id)}`;

// ── One place ──────────────────────────────────────────
export function placePage(stay, detail, siblings) {
  const p = { ...stay, ...(detail.property || {}) };
  const url = SITE + stay.path;
  const city = stay.cityName;
  const type = typeLabel(p.type);
  const area = [p.neighbourhood && p.neighbourhood !== city ? p.neighbourhood : null, city].filter(Boolean).join(', ');
  const images = [...new Set([p.cover_image, ...(p.images || [])].map(httpUrl).filter(Boolean))];
  const rooms = (Array.isArray(p.rooms) ? p.rooms : []).filter((r) => r && r.name)
    .sort((a, b) => Number(a.price_per_night || 0) - Number(b.price_per_night || 0) || String(a.name).localeCompare(b.name));
  const confirmed = rooms.filter((r) => r.price_confirmed !== false && Number(r.price_per_night) > 0).map((r) => Number(r.price_per_night));
  const amenities = (p.amenities || []).filter(Boolean);
  const reviewCount = Number(p.review_count) || 0;
  const rating = Number(p.avg_rating) || 0;
  const reviews = (detail.reviews || []).filter((r) => r && (r.review_text || r.overall_rating)).slice(0, 5);

  const title = `${p.name}, ${city} | CityPulse NG`;
  const description = clip(p.description, 155) ||
    `${type} in ${area}: photos, rooms, amenities and check-in times. See it on CityPulse.`;

  const c = crumbs([{ name: 'Places to stay', path: '/stays' }, { name: city, path: `/stays/${stay.citySlug}` }, { name: p.name, path: stay.path }]);

  const lodging = {
    '@context': 'https://schema.org',
    '@type': SCHEMA_TYPES[String(p.type || '').toLowerCase()] || 'LodgingBusiness',
    '@id': url + '#place',
    name: p.name,
    url,
    ...(p.description ? { description: clip(p.description, 600) } : {}),
    ...(images.length ? { image: images.slice(0, 10) } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(p.address ? { streetAddress: p.address } : {}),
      addressLocality: city,
      addressCountry: 'NG',
    },
    ...(p.latitude && p.longitude ? { geo: { '@type': 'GeoCoordinates', latitude: Number(p.latitude), longitude: Number(p.longitude) } } : {}),
    ...(/^\d{1,2}:\d{2}/.test(p.check_in_time || '') ? { checkinTime: p.check_in_time.slice(0, 5) } : {}),
    ...(/^\d{1,2}:\d{2}/.test(p.check_out_time || '') ? { checkoutTime: p.check_out_time.slice(0, 5) } : {}),
    ...(amenities.length ? { amenityFeature: amenities.map((a) => ({ '@type': 'LocationFeatureSpecification', name: amenityLabel(a), value: true })) } : {}),
    ...(confirmed.length ? { priceRange: confirmed.length > 1 && Math.min(...confirmed) !== Math.max(...confirmed)
      ? `${naira(Math.min(...confirmed))} to ${naira(Math.max(...confirmed))} a night` : `${naira(confirmed[0])} a night` } : {}),
    ...(reviewCount > 0 && rating > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: rating.toFixed(1), reviewCount, bestRating: 5, worstRating: 1 } } : {}),
  };

  const gallery = images.length
    ? `<div class="gallery">${images.slice(0, 5).map((src, i) =>
        `<img src="${esc(src)}" alt="${esc(`${p.name} photo ${i + 1}`)}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>`).join('')}</div>` +
      (images.length > 5 ? `<div class="more-photos">${images.slice(5, 20).map((src, i) =>
        `<img src="${esc(src)}" alt="${esc(`${p.name} photo ${i + 6}`)}" loading="lazy">`).join('')}</div>` : '')
    : '';

  const roomRows = rooms.map((r) => {
    const price = r.price_confirmed !== false && Number(r.price_per_night) > 0
      ? `${naira(r.price_per_night)} <span>a night</span>` : '<span class="tbc">Price to be confirmed</span>';
    const sleeps = Number(r.max_guests) > 0 ? `${Number(r.max_guests)} ${Number(r.max_guests) === 1 ? 'guest' : 'guests'}` : '';
    const desc = r.description && !/^indicative price/i.test(r.description) ? `<div class="d">${esc(clip(r.description, 160))}</div>` : '';
    return `<tr><td><b>${esc(r.name)}</b>${desc}</td><td>${esc(sleeps)}</td><td class="p">${price}</td></tr>`;
  }).join('');
  const anyUnconfirmed = rooms.some((r) => !(r.price_confirmed !== false && Number(r.price_per_night) > 0));

  const facts = [
    p.check_in_time ? ['Check-in', `From ${clock(p.check_in_time)}`] : null,
    p.check_out_time ? ['Check-out', `By ${clock(p.check_out_time)}`] : null,
    Number(p.min_stay_nights) > 1 ? ['Minimum stay', `${Number(p.min_stay_nights)} nights`] : null,
    Number(p.max_guests) > 0 ? ['Sleeps up to', `${Number(p.max_guests)} guests`] : null,
  ].filter(Boolean);

  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([p.name, p.address, city, 'Nigeria'].filter(Boolean).join(', '))}`;
  const canBook = confirmed.length > 0;
  const cta = canBook ? `Book on CityPulse` : `See ${p.name} on CityPulse`;

  const others = siblings.filter((s) => s.id !== stay.id).slice(0, 6);

  const body = `${c.html}
<h1>${esc(p.name)}</h1>
<p class="sub">${esc(type)} · ${esc(area)}${reviewCount > 0 && rating > 0 ? ` · ★ ${rating.toFixed(1)} (${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'})` : ''}</p>
${gallery}
<div class="layout">
<div>
${p.description ? `<h2>About ${esc(p.name)}</h2><div class="about">${paragraphs(p.description)}</div>` : ''}
${rooms.length ? `<h2>Rooms</h2><table class="rooms"><thead><tr><th>Room</th><th>Sleeps</th><th>Price</th></tr></thead><tbody>${roomRows}</tbody></table>
${anyUnconfirmed ? `<p class="note">Prices marked "to be confirmed" are waiting for ${esc(p.name)} to confirm them.</p>` : ''}` : ''}
${amenities.length ? `<h2>Amenities</h2><ul class="chips">${amenities.map((a) => `<li>${esc(amenityLabel(a))}</li>`).join('')}</ul>` : ''}
${facts.length ? `<h2>Good to know</h2><div class="facts">${facts.map(([k, v]) => `<div class="fact"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`).join('')}</div>` : ''}
${p.house_rules ? `<h2>House rules</h2><div class="about">${paragraphs(p.house_rules)}</div>` : ''}
${p.cancellation_policy && /\s/.test(String(p.cancellation_policy).trim()) ? `<h2>Cancellation</h2><div class="about">${paragraphs(p.cancellation_policy)}</div>` : ''}
<h2>Location</h2>
<div class="about"><p>${esc(p.address && p.address.toLowerCase().includes(city.toLowerCase()) ? p.address : [p.address, area].filter(Boolean).join(', '))}</p></div>
<p><a href="${esc(mapsLink)}" rel="noopener" target="_blank">Get directions</a></p>
${reviews.length ? `<h2>Guest reviews</h2>${reviews.map((r) => `<div class="review"><b>${esc(String(r.full_name || 'Guest').trim().split(/\s+/)[0])}</b>${Number(r.overall_rating) ? ` · ★ ${Number(r.overall_rating).toFixed(1)}` : ''}${r.review_text ? `<p>${esc(clip(r.review_text, 400))}</p>` : ''}</div>`).join('')}` : ''}
${others.length ? `<h2>More places to stay in ${esc(city)}</h2><div class="cards">${others.map(card).join('')}</div>` : ''}
</div>
<aside class="panel">
  <div class="k">Where</div><div class="v">${esc(area)}</div>
  ${p.check_in_time ? `<div class="k">Check-in</div><div class="v">From ${esc(clock(p.check_in_time))}</div>` : ''}
  ${rooms.length ? `<div class="k">Rooms</div><div class="v">${rooms.length} ${rooms.length === 1 ? 'type' : 'types'}</div>` : ''}
  <a class="btn" href="${esc(appLink(p.id))}">${esc(cta)}</a>
  <p class="note">${canBook ? 'Pick your dates and room in the CityPulse app.' : 'Room prices are waiting for the hotel to confirm them.'}</p>
</aside>
</div>`;

  return page({ title, description, canonical: url, image: images[0], imageAlt: p.name, jsonLd: [lodging, c.json], body });
}

// ── One city ───────────────────────────────────────────
export function cityPage(city) {
  const url = `${SITE}/stays/${city.slug}`;
  const n = city.stays.length;
  const c = crumbs([{ name: 'Places to stay', path: '/stays' }, { name: city.name, path: `/stays/${city.slug}` }]);
  const list = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: `Places to stay in ${city.name}`,
    itemListElement: city.stays.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + p.path, name: p.name })),
  };
  const firstImg = city.stays.map((p) => httpUrl(p.cover_image)).find(Boolean);
  const body = `${c.html}
<h1>Places to stay in ${esc(city.name)}</h1>
<p class="lead">${n} ${n === 1 ? 'place' : 'places'} to stay in ${esc(city.name)} on CityPulse, with photos, rooms and amenities.</p>
<h2>All places</h2>
<div class="cards">${city.stays.map(card).join('')}</div>`;
  return page({
    title: `Places to stay in ${city.name} | CityPulse NG`,
    description: `Hotels and places to stay in ${city.name} on CityPulse: photos, rooms, amenities and check-in times.`,
    canonical: url, image: firstImg, jsonLd: [list, c.json], body,
  });
}

// ── Every city ─────────────────────────────────────────
export function staysIndex(allCities) {
  const url = `${SITE}/stays`;
  const body = `<h1>Places to stay on CityPulse</h1>
<p class="lead">Hotels and places to stay across Nigeria, with photos, rooms and amenities. More places join as they're added.</p>
${allCities.length ? allCities.map((c) => `<h2><a href="/stays/${esc(c.slug)}">${esc(c.name)}</a></h2><div class="cards">${c.stays.map(card).join('')}</div>`).join('')
    : '<p class="lead">No places are listed yet. Check back soon.</p>'}`;
  return page({
    title: 'Places to stay in Nigeria | CityPulse NG',
    description: 'Hotels and places to stay on CityPulse, with photos, rooms, amenities and check-in times. Launching first in Lagos.',
    canonical: url, body,
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Places to stay on CityPulse', url }],
  });
}

export const notFound = () => page({
  title: 'Place not found | CityPulse NG',
  description: 'This place is not on CityPulse right now.',
  body: `<h1>This place isn't on CityPulse right now</h1><p class="lead">It may have been removed. <a href="/stays">See all places to stay</a>.</p>`,
  noindex: true, status: 404,
});

export const unavailable = () => {
  const r = page({
    title: 'CityPulse NG',
    description: 'This page is loading. Please try again in a minute.',
    body: `<h1>One moment</h1><p class="lead">We couldn't load this page just now. Please try again in a minute.</p>`,
    noindex: true, status: 503,
  });
  r.headers.set('retry-after', '120');
  return r;
};

export const redirect = (path) => new Response(null, { status: 301, headers: { location: path } });
