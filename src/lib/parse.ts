/** Pure parsing: raw files in, validated library out. Shared by the site, the validator and the tests. */
import { parse as yaml } from 'yaml';
import { KINDS, TYPES, RELATIONS, entrySchema, sourceSchema, assetSchema } from './schema.ts';
import type { Kind, EntryData, Relation, Source, Asset } from './schema.ts';
import { linkedIds, figureIds, citedIds, plain } from './markdown.ts';

export interface Entry extends EntryData { id: string; kind: Kind; locale: string; body: string; words: number; path: string }
export interface Edge { from: string; to: string; rel: Relation }
export interface Library {
  entries: Map<string, Entry>;
  sources: Map<string, Source>;
  assets: Map<string, Asset>;
  edges: Edge[];
  /** Entries whose text mentions the key. */
  mentions: Map<string, Set<string>>;
  problems: string[];
}

/** A museum's own catalogue record is a source: entries cite it as `rec-<image id>`. */
export function recordSource(a: Asset): Source | undefined {
  if (a.verification !== 'museum-record') return undefined;
  return sourceSchema.parse({
    id: `rec-${a.id}`, kind: 'museum', by: a.collection, title: a.title,
    note: a.accession ? `Object record, accession number ${a.accession}` : 'Object record',
    url: a.source, checked: `Record read on ${a.retrieved}`,
  });
}

export function buildLibrary(files: Record<string, string>, sourcesYaml: string, assetsJson: string): Library {
  const problems: string[] = [];
  const entries = new Map<string, Entry>();
  const sources = new Map<string, Source>();
  const assets = new Map<string, Asset>();

  for (const raw of (yaml(sourcesYaml) ?? []) as unknown[]) {
    const r = sourceSchema.safeParse(raw);
    if (!r.success) { problems.push(`source ${JSON.stringify((raw as any)?.id)}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`); continue; }
    if (sources.has(r.data.id)) problems.push(`source ${r.data.id}: duplicate id`);
    sources.set(r.data.id, r.data);
  }
  for (const raw of JSON.parse(assetsJson) as unknown[]) {
    const r = assetSchema.safeParse(raw);
    if (!r.success) { problems.push(`asset ${JSON.stringify((raw as any)?.id)}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`); continue; }
    if (assets.has(r.data.id)) problems.push(`asset ${r.data.id}: duplicate id`);
    assets.set(r.data.id, r.data);
    const record = recordSource(r.data);
    if (record) sources.set(record.id, record);
  }
  for (const [file, text] of Object.entries(files)) {
    const m = /content\/([a-z-]+)\/([a-z]+)\/([a-z0-9-]+)\.md$/.exec(file);
    if (!m) { problems.push(`${file}: expected content/<locale>/<kind>/<id>.md`); continue; }
    const [, locale, kind, id] = m;
    if (!(kind in KINDS)) { problems.push(`${file}: unknown kind "${kind}"`); continue; }
    const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
    if (!fm) { problems.push(`${file}: missing front matter`); continue; }
    let data: unknown;
    try { data = yaml(fm[1]); } catch (e) { problems.push(`${file}: ${(e as Error).message.split('\n')[0]}`); continue; }
    const r = entrySchema.safeParse(data);
    if (!r.success) { problems.push(`${id}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`); continue; }
    if (TYPES[r.data.type][0] !== kind) problems.push(`${id}: type "${r.data.type}" belongs under content/${locale}/${TYPES[r.data.type][0]}/`);
    if (entries.has(id)) problems.push(`${id}: duplicate id (${entries.get(id)!.kind} and ${kind})`);
    const body = fm[2].trim();
    entries.set(id, { ...r.data, id, kind: kind as Kind, locale, body, words: plain(body).split(' ').length, path: `/${KINDS[kind as Kind].path}/${id}/` });
  }

  // relationships: every declared edge is stored once, in its declared direction
  const edges: Edge[] = [];
  const seen = new Set<string>();
  const mentions = new Map<string, Set<string>>();
  for (const e of entries.values()) {
    for (const [rel, targets] of Object.entries(e.rel) as [Relation, string[]][]) {
      for (const to of targets) {
        if (!entries.has(to)) { problems.push(`${e.id}: ${rel} points to missing entry "${to}"`); continue; }
        if (to === e.id) { problems.push(`${e.id}: ${rel} points to itself`); continue; }
        const inv = RELATIONS[rel].inverse;
        if (seen.has(`${e.id}|${rel}|${to}`) || seen.has(`${to}|${inv}|${e.id}`)) continue;
        seen.add(`${e.id}|${rel}|${to}`);
        edges.push({ from: e.id, to, rel });
      }
    }
    for (const p of e.period) if (entries.get(p)?.kind !== 'period') problems.push(`${e.id}: unknown period "${p}"`);
    for (const p of e.regions) if (entries.get(p)?.kind !== 'region') problems.push(`${e.id}: unknown region "${p}"`);
    for (const to of linkedIds(e.body)) {
      if (!entries.has(to)) { problems.push(`${e.id}: link to missing entry "${to}"`); continue; }
      if (to !== e.id) (mentions.get(to) ?? mentions.set(to, new Set()).get(to)!).add(e.id);
    }
    for (const a of [e.hero, ...e.images, ...figureIds(e.body)]) if (a && !assets.has(a)) problems.push(`${e.id}: missing image "${a}"`);
    try { for (const s of [...citedIds(e.body), ...e.refs.map((r) => r.split(',')[0]), ...e.claims.flatMap((c) => c.refs.map((r) => r.split(',')[0]))]) if (!sources.has(s)) problems.push(`${e.id}: missing source "${s}"`); }
    catch (err) { problems.push(`${e.id}: ${(err as Error).message}`); }
    if (e.start !== undefined && e.end !== undefined && e.start > e.end) problems.push(`${e.id}: start is after end`);
    if (e.start === 0 || e.end === 0) problems.push(`${e.id}: there is no year 0`);
    for (const [k, v] of Object.entries(e.facts)) if (/;[^;=]*=/.test(v)) problems.push(`${e.id}: the fact "${k}" holds several facts, give each its own line`);
  }
  for (const [id, a] of assets) if (a.period && entries.get(a.period)?.kind !== 'period') problems.push(`asset ${id}: unknown period "${a.period}"`);
  return { entries, sources, assets, edges, mentions, problems };
}

/** The year an entry is sorted by. When nobody wrote down a birth, sixty years before the death. */
export const sortYear = (e: Entry) => e.start ?? (e.end === undefined ? undefined : e.end - 60);

/** Relationships seen from one entry, grouped by the wording that fits its side. */
export function relationsOf(lib: Library, id: string): { rel: Relation; label: string; ids: string[] }[] {
  const groups = new Map<Relation, Set<string>>();
  const add = (r: Relation, x: string) => (groups.get(r) ?? groups.set(r, new Set()).get(r)!).add(x);
  for (const e of lib.edges) {
    if (e.from === id) add(e.rel, e.to);
    else if (e.to === id) add(RELATIONS[e.rel].inverse as Relation, e.from);
  }
  const order = Object.keys(RELATIONS);
  return [...groups].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]))
    .map(([rel, s]) => ({ rel, label: RELATIONS[rel].label, ids: [...s].sort((a, b) => (sortYear(lib.entries.get(a)!) ?? 0) - (sortYear(lib.entries.get(b)!) ?? 0)) }));
}
