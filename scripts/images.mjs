/**
 * Turns originals/<id>.jpg into responsive WebP files and writes data/assets.json
 * and docs/ASSET_ATTRIBUTION.md from the records in data/images.yaml.
 *
 *   npm run images            process new or changed originals, keep the rest
 *   npm run images -- --all   encode every original again
 *
 * Originals are not kept in the repository. A record whose original is missing keeps
 * the files made earlier, so the register can be edited without having the originals.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { parse } from 'yaml';
import { imageSchema } from '../src/lib/schema.ts';

const WIDTHS = [480, 960, 1600];
const QUALITY = { 480: 70, 960: 60, 1600: 54 };
const all = process.argv.includes('--all');
const originals = process.env.ORIGINALS ?? 'originals';
const previous = new Map((existsSync('data/assets.json') ? JSON.parse(readFileSync('data/assets.json', 'utf8')) : []).map((a) => [a.id, a]));

const records = parse(readFileSync('data/images.yaml', 'utf8')).map((r) => {
  const p = imageSchema.safeParse(r);
  if (!p.success) throw new Error(`${r.id}: ${p.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
  return p.data;
});

const files = (r, sizes) => sizes.map((w) => `public/assets/${r.folder}/${r.id}-${w}.webp`);
/** A small square for lists, search results and the web of connections: portraits keep the head, the rest the liveliest part. */
const thumb = (r) => `public/assets/${r.folder}/${r.id}-thumb.webp`;
const faces = new Set(readdirSync('content/en/person').map((f) => readFileSync(`content/en/person/${f}`, 'utf8').match(/^hero: (.+)$/m)?.[1]));
async function small(r, from) {
  mkdirSync(`public/assets/${r.folder}`, { recursive: true });
  const pic = sharp(from), { width, height } = await pic.metadata();
  const at = r.folder === 'coins' && width > height * 1.5 ? '0% 50%' : r.focus ?? (faces.has(r.id) ? '50% 8%' : null); // of two coin faces, the left
  if (at) {
    const side = Math.min(width, height), [x, y] = at.split(' ').map((v) => parseFloat(v) / 100);
    pic.extract({ left: Math.round((width - side) * x), top: Math.round((height - side) * y), width: side, height: side });
  }
  await pic.resize({ width: 144, height: 144, fit: 'cover', position: sharp.strategy.attention }).webp({ quality: 66, effort: 5 }).toFile(thumb(r));
}

async function build(r) {
  const src = `${originals}/${r.id}.jpg`;
  const old = previous.get(r.id);
  if (!existsSync(thumb(r)) && (existsSync(src) || old)) await small(r, existsSync(src) ? src : files(r, old.sizes)[0]);
  if (!existsSync(src)) {
    if (!old || !files(r, old.sizes).every(existsSync)) throw new Error(`${r.id}: no original at ${src} and no files made earlier`);
    return { ...r, w: old.w, h: old.h, sizes: old.sizes, tone: old.tone, sha1: old.sha1 };
  }
  const buf = readFileSync(src);
  const sha1 = createHash('sha1').update(buf).digest('hex');
  if (!all && old?.sha1 === sha1 && files(r, old.sizes).every(existsSync)) return { ...r, w: old.w, h: old.h, sizes: old.sizes, tone: old.tone, sha1 };
  const { width, height } = await sharp(buf).metadata();
  const sizes = [...WIDTHS.filter((w) => w < width), ...(width <= 1600 ? [width] : [])];
  if (sizes.length > 1 && sizes.at(-1) - sizes.at(-2) < 120) sizes.splice(-2, 1);
  mkdirSync(`public/assets/${r.folder}`, { recursive: true });
  for (const w of sizes) {
    const q = QUALITY[WIDTHS.find((x) => x >= w) ?? 1600];
    await sharp(buf).resize({ width: w, withoutEnlargement: true }).webp({ quality: q, effort: 5, smartSubsample: true }).toFile(`public/assets/${r.folder}/${r.id}-${w}.webp`);
  }
  await small(r, buf);
  const { data } = await sharp(buf).resize(1, 1, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const top = sizes.at(-1);
  return { ...r, w: top, h: Math.round((height * top) / width), sizes, tone: `#${[...data].map((v) => v.toString(16).padStart(2, '0')).join('')}`, sha1 };
}

const out = [];
const queue = [...records.entries()];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job = queue.shift(); job; job = queue.shift()) out[job[0]] = await build(job[1]);
}));
writeFileSync('data/assets.json', `[\n${out.map((a) => JSON.stringify(a)).join(',\n')}\n]\n`);

// remove files that no record uses any more
const keep = new Set(out.flatMap((a) => [...files(a, a.sizes), thumb(a)]));
for (const d of readdirSync('public/assets', { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  for (const f of readdirSync(`public/assets/${d.name}`)) if (f.endsWith('.webp') && !keep.has(`public/assets/${d.name}/${f}`)) rmSync(`public/assets/${d.name}/${f}`);
}

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const count = {};
for (const a of out) count[a.licence] = (count[a.licence] ?? 0) + 1;
const folders = [...new Set(out.map((a) => a.folder))].sort();
writeFileSync('docs/ASSET_ATTRIBUTION.md', `# Image attribution

This file is generated by \`npm run images\` from \`data/images.yaml\`. Do not edit it by hand.

The site holds ${out.length} pictures. Each was downloaded once from the source named below, resized to WebP and is served from this site. Nothing is hotlinked.

The licence covers the photograph or scan. A picture under a Creative Commons Attribution-ShareAlike licence stays under that licence: if you reuse it, credit the maker, link the licence and share changes on the same terms. Changes made here: resizing, conversion to WebP and, for one daguerreotype, cropping away the colour bar.

| Licence | Pictures |
| --- | ---: |
${Object.entries(count).sort((a, b) => b[1] - a[1]).map(([l, n]) => `| ${l} | ${n} |`).join('\n')}

**How each record was checked**

- \`museum-record\`: title, date, material and size come from the museum's own open-access data.
- \`photographer-record\`: maker, date and licence come from the photographer's own file page on Wikimedia Commons.
- \`archive-record\`: a historical picture whose details come from the archive or book named on its file page.

${folders.map((f) => `## ${f}\n\n| Picture | Maker | Collection and number | Licence | Source | Checked |\n| --- | --- | --- | --- | --- | --- |\n${out.filter((a) => a.folder === f).map((a) => `| **${cell(a.title)}**<br>\`${a.id}\` | ${cell(a.creator)}${a.photographed ? `, ${cell(a.photographed)}` : ''} | ${cell([a.collection, a.accession, a.made].filter(Boolean).join(', ')) || 'Photographed on site'} | [${cell(a.licence)}](${a.licenceUrl}) | [record](${a.source}) | ${a.verification}, ${a.retrieved} |`).join('\n')}`).join('\n\n')}
`);
console.log(`${out.length} images, ${keep.size} files`);
