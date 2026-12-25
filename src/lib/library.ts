/** The content of the site, loaded once per language at build time. */
import { buildLibrary, relationsOf, sortYear } from './parse.ts';
import type { Entry, Library } from './parse.ts';
import type { Asset, Kind, Relation } from './schema.ts';
import { DEFAULT_LOCALE } from './routes.ts';
import type { Locale } from './routes.ts';
import sourcesYaml from '../../data/sources.yaml?raw';
import assetsJson from '../../data/assets.json?raw';

export type { Entry, Library, Asset };

const files = import.meta.glob<string>('../../content/**/*.md', { query: '?raw', import: 'default', eager: true });
const cache = new Map<string, Library>();

/** Entries in the asked-for language, with English standing in where there is no translation yet. */
export function library(locale: Locale = DEFAULT_LOCALE as Locale): Library {
  const hit = cache.get(locale);
  if (hit) return hit;
  const pick: Record<string, string> = {};
  const id = (f: string) => f.replace(/^.*content\/[a-z-]+\//, '');
  for (const [f, text] of Object.entries(files)) if (f.includes(`/content/${DEFAULT_LOCALE}/`)) pick[id(f)] = text;
  if (locale !== DEFAULT_LOCALE) for (const [f, text] of Object.entries(files)) if (f.includes(`/content/${locale}/`)) pick[id(f)] = text;
  const lib = buildLibrary(Object.fromEntries(Object.entries(pick).map(([k, v]) => [`content/${locale}/${k}`, v])), sourcesYaml, assetsJson);
  if (lib.problems.length) throw new Error(`Content problems (run "npm run check:data"):\n${lib.problems.slice(0, 20).join('\n')}`);
  cache.set(locale, lib);
  return lib;
}

export const live = (e: Entry) => e.status !== 'planned';
export const byDate = (a: Entry, b: Entry) => (sortYear(a) ?? 99999) - (sortYear(b) ?? 99999) || (a.end ?? 99999) - (b.end ?? 99999) || a.title.localeCompare(b.title);
export const ofKind = (lib: Library, kind: Kind) => [...lib.entries.values()].filter((e) => e.kind === kind && live(e)).sort(byDate);
export const ages = (lib: Library) => ofKind(lib, 'period');
export const get = (lib: Library, id: string): Entry => {
  const e = lib.entries.get(id);
  if (!e) throw new Error(`No entry "${id}"`);
  return e;
};
export const pic = (lib: Library, id?: string): Asset | undefined => (id ? lib.assets.get(id) : undefined);
export const heroIn = (lib: Library, e: Entry) => pic(lib, e.hero);
/** The age an entry is coloured by: its first period, or its region's neutral tone. */
export const ageOf = (e: Entry) => (e.kind === 'period' ? e.id : e.period[0]);

/** Related entries for the end of an article: declared relations first, then shared mentions. */
export function neighbours(lib: Library, id: string, max = 8): Entry[] {
  const score = new Map<string, number>();
  const add = (x: string, n: number) => { if (x !== id) score.set(x, (score.get(x) ?? 0) + n); };
  for (const g of relationsOf(lib, id)) for (const x of g.ids) add(x, 4);
  for (const x of lib.mentions.get(id) ?? []) add(x, 2);
  for (const [to, from] of lib.mentions) if (from.has(id)) add(to, 2);
  const me = get(lib, id);
  return [...score].map(([x, n]) => {
    const e = get(lib, x);
    return { e, n: n + e.period.filter((p) => me.period.includes(p)).length + (e.weight === 1 ? 1 : 0) };
  }).filter(({ e }) => live(e) && e.kind !== 'period' && e.kind !== 'region').sort((a, b) => b.n - a.n || byDate(a.e, b.e)).slice(0, max).map(({ e }) => e);
}
export const mentionsOf = (lib: Library, id: string) => [...(lib.mentions.get(id) ?? [])].map((x) => get(lib, x)).filter(live).sort(byDate);
export { relationsOf };
export type { Relation };
