import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildLibrary, sortYear } from '../../src/lib/parse.ts';
import { RELATIONS } from '../../src/lib/schema.ts';
import { year, range } from '../../src/lib/dates.ts';

const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${d}/${f.name}`) : [`${d}/${f.name}`]));
const files = Object.fromEntries(walk('content/en').filter((f) => f.endsWith('.md')).map((f) => [f, readFileSync(f, 'utf8')]));
const lib = buildLibrary(files, readFileSync('data/sources.yaml', 'utf8'), readFileSync('data/assets.json', 'utf8'));
const entries = [...lib.entries.values()], names = (l: { id: string }[]) => l.map((x) => x.id);

describe('entries', () => {
  it('pass every check of the content model', () => expect(lib.problems).toEqual([]));
  it('have dates in order and no year 0', () => {
    expect(names(entries.filter((e) => e.start !== undefined && e.end !== undefined && e.start > e.end))).toEqual([]);
    expect(names(entries.filter((e) => e.start === 0 || e.end === 0))).toEqual([]);
  });
  it('have unique titles within a section', () => { const seen = new Map<string, string>(), twice: string[] = []; for (const e of entries) { const k = `${e.kind}|${e.title.toLowerCase()}`; if (seen.has(k)) twice.push(`${seen.get(k)} and ${e.id}`); seen.set(k, e.id); } expect(twice).toEqual([]); });
  it('have a summary that fits a search result', () => expect(names(entries.filter((e) => e.summary.length < 25 || e.summary.length > 260))).toEqual([]));
  it('cite at least one source when published', () => expect(names(entries.filter((e) => e.status === 'published' && !/\[@/.test(e.body) && !e.refs.length))).toEqual([]));
  it('sit inside the region the site covers', () => { for (const e of entries) if (e.place?.lat !== undefined) { expect(e.place.lat, e.id).toBeGreaterThan(-1); expect(e.place.lat, e.id).toBeLessThan(45); expect(e.place.lon, e.id).toBeGreaterThan(55); expect(e.place.lon, e.id).toBeLessThan(105); } });
  it('lie within the age they are filed under, give or take', () => {
    const off = entries.filter((e) => e.kind === 'event' && e.start !== undefined && e.period.length && !e.period.some((p) => { const a = lib.entries.get(p)!; return e.start! <= (a.end ?? 1950) + 60 && (e.end ?? e.start!) >= a.start! - 60; }));
    expect(names(off)).toEqual([]);
  });
});

describe('relationships', () => {
  it('point to entries that exist', () => expect(lib.edges.filter((e) => !lib.entries.has(e.to) || !lib.entries.has(e.from))).toEqual([]));
  it('never tie an entry to itself or repeat', () => { expect(lib.edges.filter((e) => e.from === e.to)).toEqual([]); expect(new Set(lib.edges.map((e) => `${e.from}|${e.rel}|${e.to}`)).size).toBe(lib.edges.length); });
  it('have an inverse for every kind', () => { for (const [k, r] of Object.entries(RELATIONS)) expect((RELATIONS as Record<string, { inverse: string }>)[r.inverse]?.inverse, k).toBe(k); });
  it('leave no entry alone', () => { const tied = new Set(lib.edges.flatMap((e) => [e.from, e.to])); expect(names(entries.filter((e) => e.kind !== 'period' && !tied.has(e.id) && !entries.some((x) => x.regions.includes(e.id))))).toEqual([]); });
});

describe('pictures', () => {
  const all = [...lib.assets.values()];
  it('carry a licence, a source page and a description', () => {
    expect(names(all.filter((a) => !a.licence || !/^https:\/\//.test(a.source) || !a.alt || a.alt.length < 15 || !a.caption))).toEqual([]);
    expect(names(all.filter((a) => /^CC BY/.test(a.licence) && !a.creator))).toEqual([]);
  });
  it('use free licences only', () => expect([...new Set(all.map((a) => a.licence))].filter((l) => !/^(Public domain|CC0 1\.0|CC BY(-SA)? \d\.\d( ([a-z]{2}|IGO))?|Free Art License 1\.3|GODL-India)$/.test(l))).toEqual([]));
});

describe('sources', () => {
  it('can be found by a reader', () => expect([...lib.sources.values()].filter((s) => !s.isbn && !s.doi && !s.url && !s.pub && !s.in).map((s) => s.id)).toEqual([]));
  it('have plausible ISBNs', () => {
    const ok = (raw: string) => { const d = raw.replace(/[- ]/g, ''); if (d.length === 13) return [...d].reduce((n, c, i) => n + Number(c) * (i % 2 ? 3 : 1), 0) % 10 === 0; if (d.length === 10) return [...d].reduce((n, c, i) => n + (c === 'X' ? 10 : Number(c)) * (10 - i), 0) % 11 === 0; return false; };
    expect([...lib.sources.values()].filter((s) => s.isbn && !ok(s.isbn)).map((s) => `${s.id} ${s.isbn}`)).toEqual([]);
  });
});

describe('years', () => {
  it('are written with their era', () => { expect(year(-268)).toBe('268 BCE'); expect(year(1526)).toBe('1526 CE'); expect(range(-268, -232)).toBe('268–232 BCE'); expect(range(-100, 300)).toBe('100 BCE – 300 CE'); expect(range(1526, 1526)).toBe('1526 CE'); });
  it('place somebody whose birth is unknown by the death', () => { const at = (id: string) => sortYear(lib.entries.get(id)!)!; expect(at('amir-khusrau')).toBeLessThan(at('chokhamela')); expect(at('chokhamela')).toBeLessThan(at('ibn-battuta')); });
});
