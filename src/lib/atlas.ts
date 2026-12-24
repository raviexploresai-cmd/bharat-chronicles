/** Everything the atlas needs beyond the outlines, gathered at build time. */
import { parse } from 'yaml';
import routesYaml from '../../data/atlas/routes.yaml?raw';
import edictsYaml from '../../data/atlas/edicts.yaml?raw';
import capitalsYaml from '../../data/atlas/capitals.yaml?raw';
import momentsYaml from '../../data/atlas/moments.yaml?raw';
import { ageOf, ages, get, heroIn, live, ofKind, relationsOf } from './library.ts';
import type { Entry, Library } from './library.ts';
import { pigment } from './atlasdata.ts';
import { seatedYears } from './geometry.ts';
import { extentFile } from './minimap.ts';
import { imageUrl } from './img.ts';
import { cap, certainty, datesOf, typeLabel } from './present.ts';
import { project } from './projection.ts';
import { link } from './routes.ts';
import type { Locale } from './routes.ts';
import { values } from './facets.ts';
import { sourceLine } from './article.ts';

export interface Moment { year: number; title: string; text: string }
export const moments: Moment[] = parse(momentsYaml);

export const LAYERS = {
  states: 'States and empires', capitals: 'Capitals', cities: 'Towns and ports', sites: 'Archaeological sites', sacred: 'Religious centres', monuments: 'Forts, tombs and palaces',
  events: 'Battles and events', texts: 'Inscriptions, texts and finds', routes: 'Trade routes', rivers: 'Rivers', relief: 'Mountains and sea floor',
} as const;
export type Layer = keyof typeof LAYERS;
export interface Spot { id: string; l: Layer; t: string; k: string; x: number; y: number; a?: number; b?: number; d: string; s: string; u: string; g?: string; i?: string; c?: string; r: string[]; f?: string[]; w: number; n?: string }
export interface PolityInfo { t: string; d: string; s: string; u: string; g?: string; c: string; i?: string; k: string; capitals: [string, number, number, number, number][]; seat?: string; rulers: { t: string; u: string; d: string; a?: number; b?: number }[]; events: { t: string; u: string; a?: number; d: string }[] }
export interface Route { id: string; t: string; m: 'land' | 'sea' | 'rail'; a: number; b: number; basis: string; refs: string[]; see?: { t: string; u: string }; d: string; stops: [string, number, number][] }
export interface AtlasData { spots: Spot[]; polities: Record<string, PolityInfo>; routes: Route[]; regions: { id: string; t: string; box: [number, number, number, number] }[]; ages: { id: string; t: string; n: string; a: number; b: number }[]; moments: Moment[] }

const r1 = (n: number) => Math.round(n * 10) / 10;
const xy = (lat: number, lon: number): [number, number] => project(lon, lat).map(r1) as [number, number];

/** A smooth line through the stops (Catmull-Rom), softer for sea lanes than for roads. */
export function curve(points: [number, number][], ease: number): string {
  const p = (i: number) => points[Math.min(Math.max(i, 0), points.length - 1)];
  let d = `M${points[0].join(' ')}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    d += `C${[b[0] + (c[0] - a[0]) * ease, b[1] + (c[1] - a[1]) * ease, c[0] - (e[0] - b[0]) * ease, c[1] - (e[1] - b[1]) * ease, ...c].map(r1).join(' ')}`;
  }
  return d;
}

/** A capital shows while it lies inside the outline of its state. Where the outline never reaches it, the known dates win. */
function seats(id: string, p: [number, number], a: number, b: number) {
  const years = seatedYears(extentFile.extents.filter((x) => x.e === id), p, a, b);
  return years.length ? years : [[a, b]];
}

function layerOf(e: Entry, faith: string[]): Layer | undefined {
  if (e.kind === 'event') return 'events';
  if (e.kind === 'work' || e.kind === 'object') return 'texts';
  if (e.kind !== 'place') return undefined;
  if (['city', 'settlement', 'port', 'historical-location'].includes(e.type)) return 'cities';
  if (e.type === 'archaeological-site') return 'sites';
  if (['temple', 'stupa', 'monastery', 'mosque', 'church'].includes(e.type) || (e.type === 'caves' && faith.length)) return 'sacred';
  return e.type === 'caves' ? 'sites' : 'monuments';
}

export function atlasData(lib: Library, locale: Locale): AtlasData {
  const href = (e: Entry) => link(locale, e.path);
  const thumb = (e: Entry) => { const h = heroIn(lib, e); return h && imageUrl(h, 480); };
  const spots: Spot[] = [];
  for (const e of lib.entries.values()) {
    if (!live(e) || !e.place) continue;
    const v = values(lib, e), l = layerOf(e, v.faith);
    if (!l) continue;
    const [x, y] = xy(e.place.lat, e.place.lon);
    spots.push({ id: e.id, l, t: e.title, k: typeLabel(e), x, y, a: e.start, b: e.kind === 'event' ? e.end ?? e.start : undefined, d: cap(datesOf(e)), s: e.summary, u: href(e), g: ageOf(e), i: thumb(e), c: certainty(e), r: e.regions, f: v.faith, w: e.weight, n: e.place.name });
  }
  const edicts: { source: string[]; sites: [string, number, number, string][] } = parse(edictsYaml), text = get(lib, 'ashokan-edicts');
  const kinds: Record<string, string> = { major: 'Major rock edicts', pillar: 'Pillar edict', minor: 'Minor rock edict or other inscription' };
  for (const [name, lat, lon, kind] of edicts.sites) {
    const [x, y] = xy(lat, lon);
    spots.push({ id: `edict-${name.toLowerCase().replace(/\W+/g, '-')}`, l: 'texts', t: `Edict at ${name}`, k: kinds[kind], x, y, a: -260, d: 'About 260 to 232 BCE', s: `An inscription of Ashoka stands, or was found, at ${name}. The marker shows the locality, to within a few kilometres.`, u: href(text), g: 'magadha-maurya', r: [], w: 3, n: name });
  }

  const caps: Record<string, [string, number, number, number, number][]> = parse(capitalsYaml);
  const polities: AtlasData['polities'] = {};
  const states = [...ofKind(lib, 'polity'), ...ofKind(lib, 'culture')], others = [...lib.entries.values()].filter((e) => live(e) && DRAWN.has(e.id) && !states.includes(e));
  for (const e of [...states, ...others]) {
    const rel = relationsOf(lib, e.id), of = (r: string) => rel.filter((g) => g.rel === r).flatMap((g) => g.ids).map((x) => get(lib, x)).filter(live);
    const seat = Object.entries(e.facts).find(([k]) => /capital|centres|base/i.test(k));
    polities[e.id] = {
      t: e.title, d: cap(datesOf(e)), s: e.summary, u: href(e), g: ageOf(e), c: pigment(e.id), i: thumb(e), k: typeLabel(e),
      capitals: (caps[e.id] ?? []).flatMap(([n, lat, lon, a, b]) => seats(e.id, project(lon, lat), a, b).map(([from, to]): PolityInfo['capitals'][number] => [n, ...xy(lat, lon), from, to])), seat: seat && `${seat[0]}: ${seat[1]}`,
      rulers: [...of('ruler'), ...of('founder')].filter((x, i, l) => x.kind === 'person' && l.indexOf(x) === i).map((x) => ({ t: x.title, u: href(x), d: datesOf(x), a: x.start, b: x.end })),
      events: [...of('fought'), ...of('joined'), ...of('includes'), ...of('led-to'), ...of('see')].filter((x, i, l) => x.kind === 'event' && l.indexOf(x) === i).map((x) => ({ t: x.title, u: href(x), a: x.start, d: datesOf(x) })).sort((a, b) => (a.a ?? 0) - (b.a ?? 0)),
    };
  }

  const raw: { id: string; name: string; mode: Route['m']; from: number; to: number; basis: string; refs: string[]; see?: string; stops: [string, number, number][] }[] = parse(routesYaml);
  const routes = raw.map((r): Route => {
    const stops = r.stops.map(([n, lat, lon]): [string, number, number] => [n, ...xy(lat, lon)]);
    return { id: r.id, t: r.name, m: r.mode, a: r.from, b: r.to, basis: r.basis, refs: r.refs.map((x) => sourceLine(lib.sources.get(x)!)), see: r.see ? { t: get(lib, r.see).title, u: href(get(lib, r.see)) } : undefined, d: curve(stops.map(([, x, y]) => [x, y]), r.mode === 'sea' ? 0.17 : 0.1), stops: stops.filter(([n]) => n) };
  });

  // a region's frame holds its own marker and every entry placed in it
  const regions = ofKind(lib, 'region').filter((r) => r.place).map((r) => {
    const own = xy(r.place!.lat, r.place!.lon);
    const pts = [own, ...spots.filter((s) => s.r.includes(r.id) && Math.hypot(s.x - own[0], s.y - own[1]) < 190).map((s): [number, number] => [s.x, s.y])];
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return { id: r.id, t: r.title, box: [Math.min(...xs) - 40, Math.min(...ys) - 40, Math.max(...xs) + 40, Math.max(...ys) + 40].map(r1) as [number, number, number, number] };
  }).sort((a, b) => a.t.localeCompare(b.t));
  const list = ages(lib);
  return { spots, polities, routes, regions, moments, ages: list.map((e, i) => ({ id: e.id, t: e.title, n: AGE_SHORT[e.id] ?? e.title, a: i ? e.start! : -10000, b: list[i + 1]?.start ?? 1950 })) };
}
/** One word for each age, for narrow places. */
export const AGE_SHORT: Record<string, string> = { 'stone-age': 'Stone', 'first-farmers': 'Farmers', 'indus-age': 'Indus', 'vedic-iron-age': 'Vedic', 'magadha-maurya': 'Maurya', 'kushan-satavahana': 'Kushan', 'gupta-age': 'Gupta', 'regional-kingdoms': 'Kingdoms', 'sultanates-vijayanagara': 'Sultanates', 'mughal-age': 'Mughal', 'company-age': 'Company', 'raj-freedom': 'Raj', epilogue: '' };
/** Every entry with an outline in the atlas. Some of them are not states, such as the war that is the article on Kalinga. */
const DRAWN = new Set(extentFile.extents.map((x) => x.e));
