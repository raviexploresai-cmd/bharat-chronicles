import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { pigment } from '../../src/lib/atlasdata.ts';
import type { ExtentFile } from '../../src/lib/atlasdata.ts';
import { seatedYears } from '../../src/lib/geometry.ts';
import { locator } from '../../src/lib/minimap.ts';
import { MAP_H, MAP_W, project, unproject } from '../../src/lib/projection.ts';
import { FIRST, LAST, step, toPos, toYear } from '../../src/lib/timescale.ts';

const file: ExtentFile = JSON.parse(readFileSync('public/atlas/extents.json', 'utf8'));
type Seat = [string, number, number, number, number];
const capitals: Record<string, Seat[]> = parse(readFileSync('data/atlas/capitals.yaml', 'utf8'));

describe('map projection', () => {
  it('round-trips', () => { for (const [lon, lat] of [[79, 22], [67, 25], [95, 27], [80.2, 6]]) { const [x, y] = project(lon, lat), [a, b] = unproject(x, y); expect(a).toBeCloseTo(lon, 6); expect(b).toBeCloseTo(lat, 6); } });
  it('keeps the subcontinent in the frame', () => { for (const [lon, lat] of [[61, 25], [97, 28], [77.5, 8], [80.6, 5.9]]) { const [x, y] = project(lon, lat); expect(x > 0 && x < MAP_W && y > 0 && y < MAP_H).toBe(true); } });
});

describe('time scale', () => {
  it('is monotonic and reversible', () => { let last = -Infinity; for (let y = FIRST; y <= LAST; y += 7) { if (!y) continue; const p = toPos(y); expect(p).toBeGreaterThan(last); last = p; expect(Math.abs(toYear(p) - y)).toBeLessThanOrEqual(1); } });
  it('has no year 0', () => { for (let t = 0; t <= 1000; t += 0.5) expect(toYear(t)).not.toBe(0); expect(step(-1, 1)).toBe(1); expect(step(1, -1)).toBe(-1); expect(step(-5, 5)).not.toBe(0); });
});

describe('maps inside articles', () => {
  const title = (id: string) => ({ marathas: 'The Marathas' })[id] ?? id;
  it('name a state drawn in several parts after its entry', () => {
    const html = locator('1760 marathas hyderabad-state', title);
    expect(html).toContain('</span>Marathas');
    expect(html).not.toContain('Thanjavur Marathas');
  });
  it('refuse a state that is not drawn in that year', () => { expect(() => locator('1765 marathas mughal-empire', title)).toThrow('nothing is drawn for mughal-empire'); });
});

describe('outlines', () => {
  it('have sound years and shapes', () => { for (const x of file.extents) { expect(x.a, x.n).toBeLessThanOrEqual(x.b); expect(x.a).not.toBe(0); expect(x.d.startsWith('M')).toBe(true); } });
  it('has a colour for every state', () => { for (const id of new Set(file.extents.map((x) => x.e))) expect(pigment(id)).toMatch(/^#[0-9A-F]{6}$/i); });
  it('contain each capital for at least part of its time', () => {
    const lost = Object.entries(capitals).flatMap(([id, list]) => list.filter(([, lat, lon, a, b]) => { const mine = file.extents.filter((e) => e.e === id); return mine.length && !seatedYears(mine, project(lon, lat), a, b).length; }).map(([n]) => `${id}: ${n}`));
    // seats that the coarse outlines of the source dataset miss; listed in docs/MAP_DATA_METHODOLOGY.md
    expect(lost).toEqual(['hoysalas: Belur', 'hyderabad-state: Aurangabad', 'marathas: Raigad', 'nayakas: Senji', 'nayakas: Keladi', 'pushyabhuti-harsha: Thanesar', 'rajput-kingdoms: Jaipur', 'satavahanas: Dhanyakataka', 'vijayanagara: Chandragiri']);
  });
});
