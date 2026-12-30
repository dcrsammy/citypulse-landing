import { allStays, stayDetail, slugify, safeDecode, ApiDown } from '../../_lib/data.js';
import { placePage, notFound, unavailable, redirect } from '../../_lib/render.js';

// /stays/<city>/<place>: one live place, built from what the listing says
export async function onRequestGet(ctx) {
  const { pathname } = new URL(ctx.request.url);
  const city = slugify(safeDecode(ctx.params.city));
  const slug = slugify(safeDecode(ctx.params.slug));
  try {
    const stays = await allStays(ctx);
    let stay = stays.find((p) => p.citySlug === city && p.slug === slug);
    // An old or changed address: the same place under another city or name, or its id at the end
    if (!stay) {
      const idPart = (/-([0-9a-f]{6})$/.exec(slug) || [])[1];
      stay = stays.find((p) => p.slug === slug) ||
        (idPart && stays.find((p) => String(p.id).startsWith(idPart) && slug.startsWith(slugify(p.name))));
      if (!stay) return notFound();
    }
    if (pathname !== stay.path) return redirect(stay.path);
    const detail = await stayDetail(stay.id, ctx);
    if (!detail || detail.notFound || !detail.property) return notFound();
    return placePage(stay, detail, stays.filter((p) => p.citySlug === stay.citySlug));
  } catch (e) {
    if (e instanceof ApiDown) return unavailable();
    throw e;
  }
}
