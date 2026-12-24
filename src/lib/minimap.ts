/** Small static maps drawn at build time. The base comes once from /atlas/base.svg. */
import { readFileSync } from 'node:fs';
import { at, parseYear, pigment } from './atlasdata.ts';
import type { Extent, ExtentFile } from './atlasdata.ts';
import { esc } from './img.ts';
import { year as fmt } from './dates.ts';
import { MAP_H, project } from './projection.ts';

export const extentFile: ExtentFile = JSON.parse(readFileSync('public/atlas/extents.json', 'utf8'));

export interface MiniMapOptions {
  /** x, y, width, height in map units */
  view?: [number, number, number, number];
  extents?: { d: string; colour: string; strong?: boolean; kind?: string }[];
  points?: { lon: number; lat: number; label?: string; main?: boolean; side?: 'l' | 'r' }[];
  label: string;
  className?: string;
  rivers?: 1 | 2 | 3;
}
const r1 = (n: number) => Math.round(n * 10) / 10;

export function minimap(o: MiniMapOptions): string {
  const [x, y, w, h] = o.view ?? [120, 60, 780, 840];
  const u = w / 100; // one hundredth of the frame, for sizes that keep their look at any crop
  const shapes = (o.extents ?? []).map((e) => `<path d="${e.d}" fill="${e.colour}" stroke="${e.colour}" class="mm-x${e.strong ? ' is-main' : ''}${e.kind && e.kind !== 'documented' ? ' is-soft' : ''}" style="stroke-width:${r1(u * 0.35)}"/>`).join('');
  const dots = (o.points ?? []).map((p) => {
    const [px, py] = project(p.lon, p.lat);
    const left = p.side ? p.side === 'l' : px > x + w * 0.68;
    return `<g class="mm-pt${p.main ? ' is-main' : ''}"><circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(u * (p.main ? 1.5 : 0.9))}" style="stroke-width:${r1(u * 0.5)}"/>${p.label ? `<text x="${r1(px + (left ? -1 : 1) * u * 2.6)}" y="${r1(py + u * 1.5)}" text-anchor="${left ? 'end' : 'start'}" style="font-size:${r1(u * 4.4)}px;stroke-width:${r1(u * 1)}">${esc(p.label)}</text>` : ''}</g>`;
  }).join('');
  const rivers = [1, 2, 3].slice(0, o.rivers ?? 2).map((n) => `<use href="/atlas/base.svg#r${n}" style="stroke-width:${r1(u * (0.55 - n * 0.11))}"/>`).join('');
  return `<svg class="mm ${o.className ?? ''}" viewBox="${[x, y, w, h].map(r1).join(' ')}" role="img" aria-label="${esc(o.label)}"><use href="/atlas/base.svg#land" class="mm-land" style="stroke-width:${r1(u * 0.25)}"/><g class="mm-rivers">${rivers}</g>${shapes}${dots}</svg>`;
}

/** Bounding box of path data made of absolute M and relative l commands, as the atlas builder writes it. */
export function bounds(d: string): [number, number, number, number] {
  let x = 0, y = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, sx = 0, sy = 0;
  for (const m of d.matchAll(/([MlLz])([^MlLz]*)/g)) {
    if (m[1] === 'z') { x = sx; y = sy; continue; }
    const v = (m[2].match(/-?\d*\.?\d+/g) ?? []).map(Number);
    for (let i = 0; i + 1 < v.length; i += 2) {
      if (m[1] === 'l') { x += v[i]; y += v[i + 1]; } else { x = v[i]; y = v[i + 1]; if (i === 0 && m[1] === 'M') { sx = x; sy = y; } }
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  return [x0, y0, x1, y1];
}

/** A frame around a box, never tighter than `min` units and kept inside the map. */
export function frame([x0, y0, x1, y1]: number[], pad = 0.18, min = 260, ratio = 1): [number, number, number, number] {
  let w = Math.max((x1 - x0) * (1 + pad * 2), min), h = Math.max((y1 - y0) * (1 + pad * 2), min / ratio);
  if (w / h < ratio) w = h * ratio; else h = w / ratio;
  w = Math.min(w, 1000); h = Math.min(h, MAP_H);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return [Math.min(Math.max(cx - w / 2, 0), 1000 - w), Math.min(Math.max(cy - h / 2, 0), MAP_H - h), w, h];
}

/** The year at which an entry's own extent is largest. */
export function peak(id: string): { year: number; area: number; list: Extent[] } | undefined {
  const mine = extentFile.extents.filter((x) => x.e === id && x.k !== 'contested');
  let best: { year: number; area: number; list: Extent[] } | undefined;
  for (const y of new Set(mine.flatMap((x) => [x.a, x.b]))) {
    const list = at(mine, y), area = list.reduce((s, x) => s + x.s, 0);
    if (!best || area > best.area) best = { year: y, area, list };
  }
  return best;
}

export function extentMap(id: string, title: string, year?: number, ratio = 1): string | undefined {
  const top = peak(id);
  if (!top) return;
  const y = year ?? top.year;
  const all = at(extentFile.extents, y);
  const mine = all.filter((x) => x.e === id);
  if (!mine.length) return;
  const box = mine.map((x) => bounds(x.d)).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  return minimap({
    view: frame(box, 0.14, 300, ratio),
    extents: mine.map((x) => ({ d: x.d, colour: pigment(id), strong: true, kind: x.k })),
    label: `Map: ${title}, about ${fmt(y)}`,
  });
}

/** `::map 250BCE maurya-empire kushan-empire` inside an article. A state drawn in several parts goes by the title of its entry. */
export function locator(args: string, titleOf: (id: string) => string): string {
  const [when, ...ids] = args.trim().split(/\s+/);
  const y = parseYear(when);
  const list = at(extentFile.extents, y).filter((x) => ids.includes(x.e));
  const missing = ids.filter((id) => !list.some((x) => x.e === id));
  if (missing.length) throw new Error(`::map ${args}: nothing is drawn for ${missing.join(', ')} in ${when}`);
  const box = list.map((x) => bounds(x.d)).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  const names = ids.map((id) => {
    const parts = new Set(list.filter((x) => x.e === id).map((x) => x.n));
    return [id, parts.size === 1 ? [...parts][0] : titleOf(id).replace(/^The /, '')];
  });
  return `<figure class="fig fig-map">${minimap({ view: frame(box, 0.12, 320, 1.35), extents: list.map((x) => ({ d: x.d, colour: pigment(x.e), strong: true, kind: x.k })), label: `Map of ${names.map(([, n]) => n).join(', ')} about ${fmt(y)}` })}<figcaption>${names.map(([id, n]) => `<span class="swatch" style="--c:${pigment(id)}"></span>${esc(n)}`).join(' &nbsp; ')} about ${fmt(y)}. Outlines are approximate. <a href="/atlas/?year=${y}">Open this year in the atlas</a></figcaption></figure>`;
}
