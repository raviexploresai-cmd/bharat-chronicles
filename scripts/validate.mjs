/** Checks every entry, source and image record. The build stops when this finds a problem. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { buildLibrary } from '../src/lib/parse.ts';
import { TYPES, KINDS } from '../src/lib/schema.ts';
import { LOCALES } from '../site.config.mjs';

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${d}/${f.name}`) : `${d}/${f.name}`));
const sources = readFileSync('data/sources.yaml', 'utf8');
const assets = readFileSync('data/assets.json', 'utf8');
let failed = false;

for (const locale of Object.keys(LOCALES)) {
  const files = Object.fromEntries(walk(`content/${locale}`).filter((f) => f.endsWith('.md')).map((f) => [f, readFileSync(f, 'utf8')]));
  const lib = buildLibrary(files, sources, assets);
  const problems = [...lib.problems];
  const notes = [];
  for (const a of lib.assets.values()) for (const w of a.sizes) {
    const f = `public/assets/${a.folder}/${a.id}-${w}.webp`;
    if (!existsSync(f)) problems.push(`image ${a.id}: ${f} does not exist`);
  }
  const atlas = JSON.parse(readFileSync('public/atlas/extents.json', 'utf8')).extents;
  for (const id of new Set(atlas.map((x) => x.e).filter(Boolean))) if (!lib.entries.has(id)) problems.push(`atlas: extent points to missing entry "${id}"`);
  const usedSources = new Set(), usedAssets = new Set();
  for (const e of lib.entries.values()) {
    const cited = [...e.body.matchAll(/\[@([^\]]+)\]/g)].flatMap((m) => m[1].split(';').map((x) => x.trim().replace(/^@/, '').split(',')[0]));
    for (const s of [...cited, ...e.refs.map((r) => r.split(',')[0]), ...e.claims.flatMap((c) => c.refs.map((r) => r.split(',')[0]))]) usedSources.add(s);
    for (const a of [e.hero, ...e.images, ...[...e.body.matchAll(/!\[\[([a-z0-9-]+)/g)].map((m) => m[1])]) if (a) usedAssets.add(a);
    if (e.status === 'published' && !cited.length && !e.refs.length) problems.push(`${e.id}: published without a source`);
    if (e.kind !== 'region' && e.kind !== 'debate' && !e.period.length && e.kind !== 'period') notes.push(`${e.id}: no period`);
  }
  if (process.argv.includes('--verbose')) {
    const unused = [...lib.sources.keys()].filter((s) => !usedSources.has(s));
    const unusedImages = [...lib.assets.keys()].filter((a) => !usedAssets.has(a));
    console.log(`unused sources: ${unused.join(', ') || 'none'}\nimages shown only in the archive: ${unusedImages.length}\n${unusedImages.join(', ')}\n${notes.join('\n')}`);
  }
  const by = {};
  for (const e of lib.entries.values()) by[e.kind] = (by[e.kind] ?? 0) + 1;
  const words = [...lib.entries.values()].reduce((n, e) => n + e.words, 0);
  const types = new Set([...lib.entries.values()].map((e) => e.type));
  console.log(`[${locale}] ${lib.entries.size} entries, ${words.toLocaleString('en-GB')} words, ${lib.edges.length} relationships, ${lib.sources.size} sources, ${lib.assets.size} images, ${types.size} of ${Object.keys(TYPES).length} types in use`);
  console.log(`      ${Object.keys(KINDS).map((k) => `${k} ${by[k] ?? 0}`).join(' · ')}`);
  if (problems.length) { failed = true; console.error(`\n${problems.length} problem(s):\n- ${problems.slice(0, 200).join('\n- ')}`); }
}
if (failed) process.exit(1);
