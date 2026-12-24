/** Every entry and every declared relationship, for the web of connections. */
import type { APIRoute } from 'astro';
import { ageOf, byDate, heroIn, library, live } from '../../../lib/library.ts';
import { groupOf } from '../../../lib/graph.ts';
import type { GraphData, Node } from '../../../lib/graph.ts';
import { thumbUrl } from '../../../lib/img.ts';
import { datesOf, inline, typeLabel } from '../../../lib/present.ts';
import { link, perLocale } from '../../../lib/routes.ts';
import type { Locale } from '../../../lib/routes.ts';
import { RELATION_IDS } from '../../../lib/schema.ts';
export const getStaticPaths = perLocale;
export const GET: APIRoute = ({ props }) => {
  const locale = props.locale as Locale, lib = library(locale);
  const list = [...lib.entries.values()].filter(live).sort(byDate), at = new Map(list.map((e, i) => [e.id, i]));
  const nodes = list.map((e): Node => {
    const h = heroIn(lib, e);
    return { id: e.id, t: e.title.replace(/^The /, ''), k: typeLabel(e), d: inline(datesOf(e)), g: groupOf(e.kind), a: ageOf(e), i: h && thumbUrl(h), p: link(locale, e.path), y: e.start };
  });
  const edges = lib.edges.filter((x) => at.has(x.from) && at.has(x.to)).map((x): [number, number, number] => [at.get(x.from)!, at.get(x.to)!, RELATION_IDS.indexOf(x.rel)]);
  const tied = new Set(edges.flatMap(([a, b]) => [`${a}.${b}`, `${b}.${a}`])), text: [number, number][] = [];
  for (const [to, from] of lib.mentions) for (const f of from) {
    const a = at.get(f), b = at.get(to);
    if (a === undefined || b === undefined || tied.has(`${a}.${b}`)) continue;
    tied.add(`${a}.${b}`).add(`${b}.${a}`);
    text.push([a, b]);
  }
  return new Response(JSON.stringify({ nodes, edges, rels: RELATION_IDS, text } satisfies GraphData));
};
