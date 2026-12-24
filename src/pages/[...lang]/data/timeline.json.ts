/** Entries with dates, for the timeline. */
import type { APIRoute } from 'astro';
import { ageOf } from '../../../lib/library.ts';
import { library } from '../../../lib/library.ts';
import { timelineEntries } from '../../../lib/timeline.ts';
import { datesOf } from '../../../lib/present.ts';
import { link, perLocale } from '../../../lib/routes.ts';
import type { Locale } from '../../../lib/routes.ts';
export const getStaticPaths = perLocale;
export const GET: APIRoute = ({ props }) => {
  const locale = props.locale as Locale;
  return new Response(JSON.stringify(timelineEntries(library(locale)).map((e) => ({ id: e.id, t: e.title.replace(/^The /, ''), a: e.start, b: e.end, c: e.circa || undefined, d: datesOf(e), s: e.stream, w: e.weight, g: ageOf(e), u: link(locale, e.path), k: e.kind }))));
};
