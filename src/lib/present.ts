/** Small decisions about how an entry is shown, shared by pages, lists and data files. */
import type { Entry, Library } from './library.ts';
import { ageOf, get, heroIn as heroOf } from './library.ts';
import { KINDS, TYPES } from './schema.ts';
import { range, iso } from './dates.ts';
import { imageUrl } from './img.ts';
import { link } from './routes.ts';
import type { Locale } from './routes.ts';
import { SITE } from '../../site.config.mjs';

export const typeLabel = (e: Entry) => (e.kind === 'debate' ? KINDS.debate.one : TYPES[e.type][1]);
export const datesOf = (e: Entry) => e.dates ?? range(e.start, e.end, e.circa);
/** Dates that open with a word are lower-cased inside a sentence. */
export const inline = (s: string) => (/^(About|From|Late|Early|Mid|Second|Third|Fourth|First|Before|After|Since|Until|Debated|Ruled|In)\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const ageTitle = (lib: Library, e: Entry) => { const a = ageOf(e); return a ? get(lib, a).title : ''; };

/** "At a glance": the entry's own facts, completed from the museum record of the object shown. */
export function factsOf(lib: Library, e: Entry): [string, string][] {
  const out: [string, string][] = [];
  const add = (k: string, v?: string) => { if (v && !out.some(([x]) => x.toLowerCase() === k.toLowerCase())) out.push([k, cap(v)]); };
  const a = heroOf(lib, e);
  if (e.kind === 'object') {
    add('Date', datesOf(e));
    if (a?.verification === 'museum-record') { add('Made in', a.place); add('Material', a.material); add('Size', a.dimensions); }
    for (const [k, v] of Object.entries(e.facts)) add(k, v);
    if (!e.facts['Kept in']) add('Kept in', a?.collection?.replace(/ \((?:photograph|auction|photo).*\)$/, ''));
    if (a?.verification === 'museum-record') { add('Accession number', a.accession); add('Acquired', a.credit); }
    if (!e.facts['Found'] && a?.verification === 'museum-record' && !e.place) add('Findspot', 'Not recorded by the museum');
  } else {
    if ((e.start !== undefined || e.dates) && e.kind !== 'region') add(e.kind === 'person' ? 'Life' : 'Dates', datesOf(e));
    for (const [k, v] of Object.entries(e.facts)) add(k, v);
  }
  if (e.place?.name) add('Place', [e.place.name, e.place.country && !e.place.name.includes(e.place.country) ? `in today’s ${e.place.country}` : ''].filter(Boolean).join(', '));
  return out;
}

const CERTAINTY: Record<string, string> = { exact: 'Position known', approximate: 'Position approximate', area: 'Marks the area, not a single spot', probable: 'Position probable', disputed: 'Position disputed' };
export const certainty = (e: Entry) => (e.place?.certainty ? (CERTAINTY[e.place.certainty] ?? e.place.certainty) : undefined);

const SCHEMA_TYPE: Partial<Record<Entry['kind'], string>> = { person: 'Person', place: 'Place', event: 'Event', object: 'VisualArtwork', work: 'CreativeWork', region: 'Place' };

/** Structured data for search engines: the article, the thing it is about, and the path to it. */
export function structured(lib: Library, e: Entry, locale: Locale) {
  const url = new URL(link(locale, e.path), SITE.url).href;
  const a = heroOf(lib, e);
  const about: Record<string, unknown> = { '@type': SCHEMA_TYPE[e.kind] ?? 'Thing', name: e.title, description: e.summary };
  if (e.alt.length) about.alternateName = e.alt;
  if (e.place) about[e.kind === 'place' || e.kind === 'region' ? 'geo' : 'location'] = e.kind === 'place' || e.kind === 'region'
    ? { '@type': 'GeoCoordinates', latitude: e.place.lat, longitude: e.place.lon }
    : { '@type': 'Place', name: e.place.name, geo: { '@type': 'GeoCoordinates', latitude: e.place.lat, longitude: e.place.lon } };
  if (e.kind === 'event' && e.start) { about.startDate = iso(e.start); if (e.end) about.endDate = iso(e.end); }
  if (e.kind === 'person' && !e.circa) { if (e.start) about.birthDate = iso(e.start); if (e.end) about.deathDate = iso(e.end); }
  return [
    {
      '@type': 'Article', headline: e.title, description: e.summary, url, mainEntityOfPage: url, inLanguage: locale, dateModified: e.reviewed, about,
      ...(a ? { image: { '@type': 'ImageObject', url: new URL(imageUrl(a), SITE.url).href, caption: a.caption, license: a.licenceUrl, acquireLicensePage: a.source, creditText: [a.creator, a.collection].filter((x) => x && x !== 'Not recorded').join(', ') || undefined } } : {}),
      isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.url }, publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    },
    crumbs([[KINDS[e.kind].many, `/${KINDS[e.kind].path}/`], [e.title, e.path]], locale),
  ];
}
export const crumbs = (list: [string, string][], locale: Locale) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [[SITE.name, '/'], ...list].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: new URL(link(locale, path), SITE.url).href })),
});
