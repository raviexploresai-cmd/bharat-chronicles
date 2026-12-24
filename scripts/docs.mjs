/** Writes the two documents that are lists: docs/SOURCES_AND_BIBLIOGRAPHY.md and docs/CONTENT_INDEX.md. Run `npm run docs` after changing content or sources. */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { buildLibrary } from '../src/lib/parse.ts';
import { KINDS, TYPES } from '../src/lib/schema.ts';

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${d}/${f.name}`) : `${d}/${f.name}`));
const files = Object.fromEntries(walk('content/en').filter((f) => f.endsWith('.md')).map((f) => [f, readFileSync(f, 'utf8')]));
const lib = buildLibrary(files, readFileSync('data/sources.yaml', 'utf8'), readFileSync('data/assets.json', 'utf8'));
const written = parse(readFileSync('data/sources.yaml', 'utf8'));

const used = new Map();
const note = (id, by) => used.set(id, (used.get(id) ?? new Set()).add(by));
for (const e of lib.entries.values()) {
  for (const m of e.body.matchAll(/\[@([^\]]+)\]/g)) for (const x of m[1].split(';')) note(x.trim().replace(/^@/, '').split(',')[0], e.id);
  for (const r of [...e.refs, ...e.claims.flatMap((c) => c.refs)]) note(r.split(',')[0], e.id);
}
for (const f of ['compare', 'road', 'discover', 'land']) for (const m of readFileSync(`data/${f}.yaml`, 'utf8').matchAll(/\[@([^\]]+)\]/g)) for (const x of m[1].split(';')) note(x.trim().replace(/^@/, '').split(',')[0], `${f} page`);

const LABEL = { primary: 'Primary texts, inscriptions and official documents', book: 'Books', chapter: 'Chapters', article: 'Articles', report: 'Reports', reference: 'Reference works', web: 'Web pages of institutions', data: 'Datasets', museum: 'Museum records' };
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|');
const line = (s) => `| \`${s.id}\` | ${[s.by, `*${cell(s.title)}*`, s.in, s.pub, s.year].filter(Boolean).map(cell).join('. ')}${s.isbn ? `. ISBN ${s.isbn}` : ''}${s.doi ? `. [doi:${s.doi}](https://doi.org/${s.doi})` : ''}${s.url ? `. [Link](${s.url})` : ''} | ${cell(s.checked.replace(/, 2[34] December 2026$/, ''))} | ${used.get(s.id)?.size ?? 0} |`;
const museum = lib.sources.size - written.length;
writeFileSync('docs/SOURCES_AND_BIBLIOGRAPHY.md', `# Sources and bibliography

This file is written by \`npm run docs\` from \`data/sources.yaml\`. Do not edit it by hand.

The register has ${written.length} works. The build adds ${museum} museum records to them, one for each object whose details come from a museum's own catalogue, so the site knows ${lib.sources.size} sources. ${[...lib.sources.keys()].filter((id) => used.has(id)).length} of them are cited on the site at the moment. The rest were confirmed while the articles were being prepared and wait for use.

## What "checked" means

Each record was confirmed to exist before it was used. The column says where: a publisher's page, a library catalogue, the reference list of a published work, or the document itself. This covers the author, title, year and number of the work.

It does not mean that a person held the book open at a page. The articles were drafted by an AI system from published scholarship, and no outside specialist has compared each sentence with the work it cites. Page numbers are not given for that reason. Anyone who cites the site should go to the source first, and the About page says so to readers.

A source that cannot be confirmed is not added. The build stops if an article cites an unknown source, or if a published article has none.

${Object.entries(LABEL).map(([k, label]) => { const list = written.filter((s) => s.kind === k).sort((a, b) => String(a.by ?? a.title).localeCompare(String(b.by ?? b.title))); return list.length ? `## ${label} (${list.length})\n\n| Id | Record | How it was confirmed | Cited by |\n| --- | --- | --- | ---: |\n${list.map(line).join('\n')}\n` : ''; }).filter(Boolean).join('\n')}`);

const all = [...lib.entries.values()], words = all.reduce((n, e) => n + e.words, 0);
writeFileSync('docs/CONTENT_INDEX.md', `# Content index

This file is written by \`npm run docs\`. It lists every entry on the site: ${all.length} entries and ${words.toLocaleString('en-GB')} words, joined by ${lib.edges.length.toLocaleString('en-GB')} recorded relationships.

${Object.entries(KINDS).map(([k, v]) => { const list = all.filter((e) => e.kind === k); return `## ${v.many} (${list.length})\n\n${k === 'period' ? list.sort((a, b) => (a.start ?? 0) - (b.start ?? 0)).map((e) => `- ${e.title} (${e.dates ?? ''}), ${e.words} words`).join('\n') : [...new Set(list.map((e) => e.type))].map((t) => `- **${TYPES[t][1]}**: ${list.filter((e) => e.type === t).map((e) => e.title).sort((a, b) => a.localeCompare(b)).join('; ')}.`).join('\n')}\n`; }).join('\n')}`);
console.log(`docs: ${written.length} sources, ${all.length} entries`);
