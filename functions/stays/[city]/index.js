import { allStays, cities, slugify, safeDecode, ApiDown } from '../../_lib/data.js';
import { cityPage, notFound, unavailable, redirect } from '../../_lib/render.js';

// /stays/<city>: the live places to stay in one city
export async function onRequestGet(ctx) {
  const { pathname } = new URL(ctx.request.url);
  const want = slugify(safeDecode(ctx.params.city));
  if (pathname !== `/stays/${want}`) return redirect(`/stays/${want}`);
  try {
    const city = cities(await allStays(ctx)).find((c) => c.slug === want);
    return city ? cityPage(city) : notFound();
  } catch (e) {
    if (e instanceof ApiDown) return unavailable();
    throw e;
  }
}
