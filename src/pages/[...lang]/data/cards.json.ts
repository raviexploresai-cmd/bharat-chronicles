/** Text and thumbnail for the cards shown when a pointer rests on a link. */
import type { APIRoute } from 'astro';
import { ageOf, heroIn, library, live } from '../../../lib/library.ts';
import { imageUrl } from '../../../lib/img.ts';
import { datesOf, inline, typeLabel } from '../../../lib/present.ts';
import { perLocale } from '../../../lib/routes.ts';
import type { Locale } from '../../../lib/routes.ts';
export const getStaticPaths = perLocale;
export const GET: APIRoute = ({ props }) => {
  const lib = library(props.locale as Locale);
  return new Response(JSON.stringify(Object.fromEntries([...lib.entries.values()].filter(live).map((e) => {
    const h = heroIn(lib, e);
    return [e.id, { t: e.title, s: e.summary, d: inline(datesOf(e)), k: typeLabel(e), i: h && imageUrl(h, 480), a: ageOf(e) }];
  }))));
};
