/** What a list can be narrowed by. Free-text catalogue values are folded into short, comparable groups. */
import type { Entry, Library } from './library.ts';
import { ages, get, heroIn, ofKind, relationsOf } from './library.ts';
import { cap, typeLabel } from './present.ts';
import type { Kind } from './schema.ts';

type Group = [string, RegExp];
const MATERIAL: Group[] = [
  ['Brick', /(?<!mud )(?<!baked and mud )\bbrick|baked/i], ['Mud and earth', /mud|clay|earth|loess/i], ['Terracotta and pottery', /terracotta|earthenware|pottery|ceramic|porcelain|stoneware/i],
  ['Sandstone', /sandstone/i], ['Granite', /granite|gneiss/i], ['Marble', /marble/i], ['Basalt', /basalt|dolerite/i], ['Schist', /schist|chlorite|phyllite|khondalite/i], ['Limestone', /limestone/i], ['Laterite', /laterite/i], ['Steatite', /steatite/i],
  ['Gold', /\bgold\b|electrum/i], ['Silver', /silver/i], ['Bronze and copper', /bronze|copper|brass|bidri/i], ['Iron and steel', /iron|steel/i],
  ['Cotton, silk and wool', /cotton|silk|wool|pashmina|textile/i], ['Paper and palm leaf', /paper|palm.?leaf|birch|vellum|parchment/i], ['Ivory, shell and crystal', /ivory|shell|crystal|agate|ruby|emerald|jade|gem|spinel/i], ['Wood', /wood|timber|teak/i], ['Stucco and plaster', /stucco|plaster|lime/i], ['Coral stone', /coral/i],
];
const FAITH: Group[] = [['Buddhist', /buddhis/i], ['Hindu', /hindu|shaiva|vaishnava|shakta|saura/i], ['Jain', /jain/i], ['Islamic', /islam|muslim|sufi/i], ['Sikh', /sikh/i], ['Christian', /christian|armenian/i], ['Ajivika', /ajivika/i], ['Royal or civic', /royal|civic|secular|palace/i]];
const STYLE: Group[] = [
  ['Prehistoric and Harappan', /shelter|harappan|prehist/i], ['Early Buddhist and Maurya', /early buddhist|mauryan|andhra|early deccan|gandhar|mathura/i], ['Gupta and Vakataka', /gupta|vakataka|early brick/i], ['Nagara (northern temple)', /nagara|kalinga|maru-gurjara|pala|kashmiri|post-gupta/i],
  ['Dravida (southern temple)', /dravida|pallava|chola|nayaka|vijayanagara/i], ['Vesara (Deccan temple)', /vesara|hoysala|kakatiya|deccan rock/i], ['Sinhala, Newar and Bhutanese', /sinhala|newar|bhutan|ahom/i], ['Sultanate', /sultanate|tughluq|bahmani|deccan$|^deccan|multani/i], ['Rajput and Maratha', /rajput|maratha|tomar/i],
  ['Mughal and later Mughal', /mughal/i], ['Sikh', /sikh/i], ['Colonial', /colonial|gothic|saracenic|deco|portuguese|dutch|indo-european|baroque/i], ['Modern', /modern/i],
];
const fold = (groups: Group[], text?: string) => (text ? groups.filter(([, re]) => re.test(text)).map(([n]) => n) : []);
const split = (text?: string) => (text ? text.split(/,\s*|\s+and\s+(?=[A-Z])/).map((x) => cap(x.trim())).filter(Boolean) : []);
/** "The Metropolitan Museum of Art, New York (photograph …)" → "The Metropolitan Museum of Art" */
const museum = (s?: string) => (s ? [s.replace(/\s*\(.*\)$/, '').split(',')[0].replace(/^The /, '')] : []);

const LABEL: Record<string, string> = {
  age: 'Age', region: 'Region', type: 'Type', faith: 'Religion', style: 'Style', material: 'Material', patron: 'Patron', country: 'Country today', collection: 'Collection', of: 'Civilisation or state', role: 'Known as',
};
const FACETS: Partial<Record<Kind, string[]>> = {
  place: ['age', 'region', 'type', 'faith', 'style', 'material', 'patron', 'country'],
  object: ['age', 'type', 'material', 'region', 'of', 'collection'],
  person: ['age', 'type', 'region'], polity: ['age', 'region', 'type'], event: ['age', 'type', 'region'], work: ['age', 'type'],
};

/** Every value of every facet for one entry. */
export function values(lib: Library, e: Entry): Record<string, string[]> {
  const f = e.facets, a = heroIn(lib, e);
  const record = a?.verification === 'museum-record' ? a : undefined;
  return {
    age: e.period, region: e.regions, type: [typeLabel(e)],
    faith: fold(FAITH, f.religion), style: fold(STYLE, f.style),
    material: fold(MATERIAL, f.material ?? e.facts.Material ?? record?.material),
    patron: split(f.patron?.replace(/\s*\(.*?\)/g, '')).filter((x) => x !== 'Unknown'),
    country: e.place?.country ? split(e.place.country) : [],
    collection: e.kind === 'object' ? museum(e.facts['Kept in'] ?? a?.collection) : [],
    of: e.kind === 'object' ? relationsOf(lib, e.id).flatMap((g) => g.ids).map((x) => get(lib, x)).filter((x) => x.kind === 'polity' || x.kind === 'culture').map((x) => x.id) : [],
  };
}

export interface Facet { key: string; label: string; options: { value: string; label: string; n: number }[] }
export function facets(lib: Library, kind: Kind, list: Entry[]): Facet[] {
  const rows = list.map((e) => values(lib, e));
  return (FACETS[kind] ?? []).map((key) => {
    const n = new Map<string, number>();
    for (const r of rows) for (const v of new Set(r[key])) n.set(v, (n.get(v) ?? 0) + 1);
    const named = key === 'age' ? ages(lib).map((a) => [a.id, a.title]) : key === 'region' ? ofKind(lib, 'region').map((r) => [r.id, r.title]).sort((a, b) => a[1].localeCompare(b[1]))
      : [...n.keys()].map((v) => [v, key === 'of' ? get(lib, v).title.replace(/^The /, '') : v]).sort((a, b) => a[1].localeCompare(b[1]));
    return { key, label: LABEL[key], options: named.filter(([v]) => n.has(v)).map(([value, label]) => ({ value, label, n: n.get(value)! })) };
  }).filter((f) => f.options.length > 1);
}
/** data-* attributes that explorer.ts reads. */
export const attrs = (lib: Library, e: Entry, keys: Facet[]) => {
  const v = values(lib, e);
  return { 'data-item': e.id, 'data-find': [e.title, ...e.alt, e.summary].join(' ').toLowerCase(), ...Object.fromEntries(keys.map((f) => [`data-${f.key}`, (v[f.key] ?? []).join('|')])) };
};
