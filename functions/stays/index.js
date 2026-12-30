import { allStays, cities, ApiDown } from '../_lib/data.js';
import { staysIndex, unavailable, redirect } from '../_lib/render.js';

// /stays: every city with live places to stay
export async function onRequestGet(ctx) {
  const { pathname } = new URL(ctx.request.url);
  if (pathname !== '/stays') return redirect('/stays');
  try {
    return staysIndex(cities(await allStays(ctx)));
  } catch (e) {
    if (e instanceof ApiDown) return unavailable();
    throw e;
  }
}
