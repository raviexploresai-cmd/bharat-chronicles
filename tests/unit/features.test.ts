import { describe, expect, it } from 'vitest';
import { atlasData } from '../../src/lib/atlas.ts';
import { library, get } from '../../src/lib/library.ts';
import { citedIds, fit, linkedIds, parseCite, render } from '../../src/lib/markdown.ts';
import { charts } from '../../src/lib/families.ts';
import { subjects, topics } from '../../src/lib/compare.ts';
import { chapters, tracks } from '../../src/lib/road.ts';
import { GAMES, discover, mixed } from '../../src/lib/discover.ts';
import { labels, views } from '../../src/lib/land.ts';
import { route, ties } from '../../src/lib/graph.ts';
import type { GraphData } from '../../src/lib/graph.ts';
import { RELATION_IDS } from '../../src/lib/schema.ts';
import { extentFile } from '../../src/lib/minimap.ts';
import { link, locales } from '../../src/lib/routes.ts';

const lib = library('en');
const hooks = { link: (id: string, w?: string) => `<a>${w ?? id}</a>`, cite: (l: { id: string; at?: string }[]) => `<sup>${l.map((x) => x.id).join()}</sup>`, figure: (id: string) => `<figure>${id}</figure>`, map: () => '<map>' };

describe('the text format', () => {
  it('knows links, citations and figures', () => {
    const { html, headings } = render('## A head\n\nSee [[ashoka|the king]] [@singh-2008, 12; @thapar-2005].\n\n![[sanchi-gateway]]', hooks);
    expect(html).toContain('<a>the king</a>'); expect(html).toContain('<sup>singh-2008,thapar-2005</sup>'); expect(html).toContain('<figure>sanchi-gateway</figure>'); expect(headings[0].text).toBe('A head');
  });
  it('does not let raw HTML through', () => expect(render('<script>alert(1)</script> <img src=x onerror=y>', hooks).html).not.toMatch(/<script|<img/));
  it('fits the title of an entry into its sentence', () => {
    expect(fit('The Chola Empire', 'A century of war with the ')).toBe('Chola Empire'); expect(fit('The Arthashastra', 'The *')).toBe('Arthashastra');
    expect(fit('The Marathas', 'He fought ')).toBe('the Marathas'); expect(fit('The Palas', '')).toBe('The Palas'); expect(fit('The Palas', 'It fell [@sen-1999]. ')).toBe('The Palas'); expect(fit('Hampi', 'at ')).toBe('Hampi');
  });
  it('takes words for a link inside a table', () => expect(render('| A |\n|---|\n| the [[cholas\\|kings]] |', hooks).html).toContain('<td>the <a>kings</a></td>'));
  it('names the rows of a table whose first column has no heading', () => { expect(render('| | Then |\n|---|---|\n| Seats | 4 |', hooks).html).toContain('<th scope="row">Seats</th>'); expect(render('| Year | What |\n|---|---|\n| 8 | War |', hooks).html).not.toContain('scope'); });
  it('reads page numbers in citations', () => expect(parseCite('singh-2008, 12–14; @thapar-2005')).toEqual([{ id: 'singh-2008', at: '12–14' }, { id: 'thapar-2005' }]));
});

describe('the network', () => {
  const ids = [...lib.entries.keys()], n = (id: string) => ids.indexOf(id);
  const web = ties({ nodes: ids.map((id) => ({ id })), edges: lib.edges.map((e) => [n(e.from), n(e.to), RELATION_IDS.indexOf(e.rel)]), rels: RELATION_IDS, text: [] } as unknown as GraphData);
  it('ties Rajaraja I to his dynasty, son and temple', () => { const near = web[n('rajaraja-i')].map((t) => ids[t.to]); for (const id of ['cholas', 'rajendra-i', 'thanjavur-temple']) expect(near).toContain(id); });
  it('is seen the same way from both ends', () => { for (const id of ['cholas', 'thanjavur-temple']) expect(web[n(id)].map((t) => ids[t.to])).toContain('rajaraja-i'); });
  it('finds a way from Mehrgarh to Gandhi, each step a real tie', () => { const way = route(web, n('mehrgarh'), n('gandhi'))!; expect(way.length).toBeGreaterThan(2); for (let i = 1; i < way.length; i++) expect(web[way[i - 1].node].some((t) => t.to === way[i].node)).toBe(true); });
});

describe('the atlas', () => {
  const { polities } = atlasData(lib, 'en');
  it('has an article for every state that it draws', () => { for (const x of extentFile.extents) if (x.e) expect(polities[x.e], `${x.n} ${x.a}`).toBeDefined(); });
});

describe('family trees', () => {
  it('cover the eight houses, with people and doubtful lines', () => { const all = charts(); expect(all.length).toBe(8); expect(all.every((c) => c.rows.length >= 5)).toBe(true); });
});

describe('the comparison', () => {
  it('answers every topic for every society', () => { for (const s of subjects) for (const t of topics) expect((s.cells as Record<string, string>)[t.id]?.length, `${s.id} ${t.id}`).toBeGreaterThan(10); expect(subjects.length).toBe(9); expect(topics.length).toBe(14); });
});

describe('the road to 1947', () => {
  it('uses entries, pictures and sources that exist', () => { for (const c of chapters) { expect(lib.assets.has(c.pic), c.pic).toBe(true); for (const e of c.events) { get(lib, e.id); if (e.pic) expect(lib.assets.has(e.pic), e.pic).toBe(true); } for (const id of linkedIds(c.text)) get(lib, id); for (const id of citedIds(c.text)) expect(lib.sources.has(id), id).toBe(true); } expect(tracks.length).toBe(5); });
  it('keeps to the years of each chapter', () => { for (const c of chapters) { const [a, b] = c.years.match(/\d{4}/g)!.map(Number); for (const e of c.events) { expect(e.y, e.id).toBeGreaterThanOrEqual(a); expect(e.y, e.id).toBeLessThanOrEqual(b); } } });
});

describe('the activities', () => {
  it('use objects that have a date and a picture', () => { for (const x of discover.dates.items) { const e = get(lib, x.id); expect(e.start, x.id).toBeDefined(); expect(lib.assets.has(e.hero!), x.id).toBe(true); } });
  it('offer each answer once', () => { for (const x of [...discover.buildings.items, ...discover.details.items]) { const l = mixed(x.name, x.not); expect(new Set(l.map((o) => o.t)).size).toBe(4); expect(l.filter((o) => o.ok).length).toBe(1); } });
  it('take the dynasty of a ruler from the entries', () => { for (const s of discover.rulers.sets) { const all = s.items.map((x) => lib.edges.find((e) => e.from === x.id && e.rel === 'ruled')?.to); expect(all.every(Boolean)).toBe(true); expect(new Set([...all, ...s.extra]).size).toBe(all.length + s.extra.length); } });
  it('exist', () => expect(GAMES.length).toBe(6));
});

describe('the relief model', () => {
  it('has a view for each part of the land and places inside the frame', () => { expect(views.length).toBeGreaterThan(6); for (const l of labels) expect(l.at[0] > 0 && l.at[0] < 1000 && l.at[1] > 0 && l.at[1] < 965, l.id).toBe(true); for (const v of views) for (const id of linkedIds(v.text)) get(lib, id); });
});

describe('addresses', () => {
  it('keep English at the root', () => { expect(locales[0]).toBe('en'); expect(link('en', '/atlas/')).toBe('/atlas/'); });
});
