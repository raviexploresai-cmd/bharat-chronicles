/** Plane geometry on outline path data made of absolute M and relative l commands. */
import type { Extent } from './atlasdata.ts';

/** Even-odd test against path data made of absolute M and relative l commands, with the distance to the edge as slack. */
export function inside(d: string, px: number, py: number, slack: number): boolean {
  let hit = false, near = Infinity;
  for (const ring of d.split('M').filter(Boolean)) {
    const v = (ring.match(/-?\d*\.?\d+/g) ?? []).map(Number), pts: [number, number][] = [[v[0], v[1]]];
    for (let i = 2; i + 1 < v.length; i += 2) pts.push([pts.at(-1)![0] + v[i], pts.at(-1)![1] + v[i + 1]]);
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [a, b] = [pts[i], pts[j]];
      if (a[1] > py !== b[1] > py && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
      const l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = l ? Math.max(0, Math.min(1, ((px - a[0]) * (b[0] - a[0]) + (py - a[1]) * (b[1] - a[1])) / l)) : 0;
      near = Math.min(near, Math.hypot(px - a[0] - t * (b[0] - a[0]), py - a[1] - t * (b[1] - a[1])));
    }
  }
  return hit || near <= slack;
}

/** The stretches of [a, b] in which a point lies within some outline of a state, to within 7 units (30 km). */
export function seatedYears(parts: Extent[], [x, y]: [number, number], a: number, b: number): [number, number][] {
  const good = parts.filter((p) => p.b >= a && p.a <= b && inside(p.d, x, y, 7)).map((p): [number, number] => [Math.max(p.a, a), Math.min(p.b, b)]).sort((p, q) => p[0] - q[0]);
  const out: [number, number][] = [];
  for (const g of good) { const last = out.at(-1); if (last && g[0] <= last[1] + 2) last[1] = Math.max(last[1], g[1]); else out.push(g); }
  return out;
}
