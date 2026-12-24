/** A whole-subcontinent picture of one year as a stand-alone SVG on midnight, small enough to use as an image. */
import { readFileSync } from 'node:fs';
import { extentFile } from './minimap.ts';
import { at, pigment } from './atlasdata.ts';

/** Drops islands smaller than `min` units and points closer than `gap` to the last one kept. */
export function thin(d: string, gap: number, min: number): string {
  return d.split('M').filter(Boolean).map((ring) => {
    const v = (ring.match(/-?\d*\.?\d+/g) ?? []).map(Number), pts: [number, number][] = [];
    let x = v[0], y = v[1];
    pts.push([x, y]);
    for (let i = 2; i + 1 < v.length; i += 2) { x += v[i]; y += v[i + 1]; pts.push([x, y]); }
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    if (Math.max(...xs) - Math.min(...xs) < min && Math.max(...ys) - Math.min(...ys) < min) return '';
    const keep = [pts[0]];
    for (const p of pts) { const l = keep.at(-1)!; if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= gap) keep.push(p); }
    return keep.length > 2 ? `M${keep.map((p) => p.map(Math.round).join(' ')).join('L')}Z` : '';
  }).join('');
}
const base = JSON.parse(readFileSync('public/atlas/base.json', 'utf8'));
const land = thin(base.land, 3.2, 9);
export function momentSvg(year: number): string {
  const list = at(extentFile.extents, year).filter((x) => x.e).sort((a, b) => b.s - a.s);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="150 80 720 810" width="720" height="810"><rect x="150" y="80" width="720" height="810" fill="#0f1430"/><path d="${land}" fill="#262e57" stroke="#56619a" stroke-width="1"/>${list.map((x) => `<path d="${thin(x.d, 2.6, 4)}" fill="${pigment(x.e)}" fill-opacity=".82" stroke="#f3ecdc" stroke-opacity=".5" stroke-width="1"/>`).join('')}</svg>`;
}
