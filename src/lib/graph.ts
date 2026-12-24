/** The web of connections: every declared relationship, ready for the explorer and for finding a way between two entries. */
import { RELATIONS } from './schema.ts';
import type { Kind, Relation } from './schema.ts';

/** Kinds gathered into the six groups a reader can switch on and off. */
export const GROUPS = {
  people: ['People', ['person']],
  states: ['States and ages', ['polity', 'period', 'culture', 'region']],
  places: ['Places', ['place']],
  events: ['Events', ['event', 'debate']],
  ideas: ['Ideas and arts', ['tradition', 'knowledge', 'art', 'life', 'trade']],
  things: ['Objects and texts', ['object', 'work']],
} as const satisfies Record<string, readonly [string, readonly Kind[]]>;
export type Group = keyof typeof GROUPS;
export const groupOf = (k: Kind) => (Object.keys(GROUPS) as Group[]).find((g) => (GROUPS[g][1] as readonly string[]).includes(k))!;

/** One entry in the web. Short keys, because the whole web travels as one file. */
export interface Node { id: string; t: string; k: string; d: string; g: Group; a?: string; i?: string; p: string; y?: number }
export interface GraphData { nodes: Node[]; edges: [number, number, number][]; rels: Relation[]; /** pairs where one article links to the other without a declared tie */ text: [number, number][] }
export interface Tie { to: number; rel: Relation }

export const relLabel = (r: Relation) => RELATIONS[r].label;

/** Every tie from both ends, so that each node knows its own side of the relationship. */
export function ties(data: GraphData): Tie[][] {
  const out: Tie[][] = data.nodes.map(() => []);
  const add = (from: number, to: number, rel: Relation) => { if (!out[from].some((t) => t.to === to && t.rel === rel)) out[from].push({ to, rel }); };
  for (const [a, b, r] of data.edges) { add(a, b, data.rels[r]); add(b, a, RELATIONS[data.rels[r]].inverse as Relation); }
  return out;
}

/** Entries whose articles link to each other, for filling out a sparse neighbourhood. */
export function named(data: GraphData): number[][] {
  const out: number[][] = data.nodes.map(() => []);
  for (const [a, b] of data.text) { out[a].push(b); out[b].push(a); }
  return out;
}

/** Vague ties and very well-connected entries make for dull routes, so they cost more. */
const COST: Partial<Record<Relation, number>> = { see: 2.2, contemporary: 1.6, includes: 1.5, 'part-of': 1.5 };

/** The most telling route between two entries (Dijkstra over a few hundred nodes). */
export function route(web: Tie[][], from: number, to: number): { node: number; rel?: Relation }[] | null {
  const best = new Array<number>(web.length).fill(Infinity), via = new Array<{ from: number; rel: Relation } | null>(web.length).fill(null), open = new Set([from]);
  best[from] = 0;
  while (open.size) {
    let n = -1;
    for (const x of open) if (n < 0 || best[x] < best[n]) n = x;
    open.delete(n);
    if (n === to) break;
    const hub = n === from ? 0 : Math.log2(1 + web[n].length) * 0.12;
    for (const t of web[n]) {
      const cost = best[n] + (COST[t.rel] ?? 1) + hub;
      if (cost < best[t.to] - 1e-9) { best[t.to] = cost; via[t.to] = { from: n, rel: t.rel }; open.add(t.to); }
    }
  }
  if (best[to] === Infinity) return null;
  const out: { node: number; rel?: Relation }[] = [];
  for (let n = to; ;) { const v = via[n]; out.unshift({ node: n, rel: v?.rel }); if (!v) break; n = v.from; }
  return out;
}
