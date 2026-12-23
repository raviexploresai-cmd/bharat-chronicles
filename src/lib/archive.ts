/** The picture archive: names for its folders, who appears where, and small helpers. */
import type { Asset, Library } from './library.ts';
import { live } from './library.ts';
import { figureIds } from './markdown.ts';

export const FOLDER_NAMES: Record<string, string> = {
  archaeology: 'Excavations and sites', artefacts: 'Artefacts', coins: 'Coins', sculptures: 'Sculpture', monuments: 'Monuments', temples: 'Temples and shrines', forts: 'Forts', paintings: 'Paintings',
  manuscripts: 'Manuscripts', inscriptions: 'Inscriptions', 'historical-maps': 'Historical maps', 'historical-photographs': 'Historical photographs', documents: 'Documents', illustrations: 'Drawings and plans', '3d-models': '3D models', 'regional-history': 'Regional history',
};
const VERIFY: Record<string, string> = { 'museum-record': 'Museum catalogue record', 'photographer-record': 'Photographer’s own record', 'archive-record': 'Archive or library record', 'needs-check': 'Needs checking' };
export const verified = (a: Asset) => VERIFY[a.verification];
export const holder = (a: Asset) => a.collection?.replace(/\s*\(.*\)$/, '').split(/[,;]/)[0].replace(/^The /, '');
/** CC BY-SA 3.0 and 4.0 behave alike for a reader, so filters show the family. */
export const licenceFamily = (a: Asset) => a.licence.replace(/\s*(IGO|de)$/, '').replace(/\s\d(\.\d)?$/, '');

const cache = new WeakMap<Library, Map<string, string[]>>();
/** asset id → ids of the entries that show it */
export function shownIn(lib: Library): Map<string, string[]> {
  const hit = cache.get(lib);
  if (hit) return hit;
  const m = new Map<string, string[]>();
  for (const e of lib.entries.values()) if (live(e)) for (const a of new Set([e.hero, ...e.images, ...figureIds(e.body)])) if (a) (m.get(a) ?? m.set(a, []).get(a)!).push(e.id);
  cache.set(lib, m);
  return m;
}
const cites = new WeakMap<Library, Map<string, string[]>>();
/** source id → ids of the entries that cite it */
export function citedIn(lib: Library): Map<string, string[]> {
  const hit = cites.get(lib);
  if (hit) return hit;
  const m = new Map<string, string[]>();
  for (const e of lib.entries.values()) if (live(e)) {
    const ids = new Set([...e.body.matchAll(/\[@([^\]]+)\]/g)].flatMap((x) => x[1].split(';').map((s) => s.replace(/^\s*@?/, '').split(',')[0].trim())));
    for (const r of [...e.refs, ...e.claims.flatMap((c) => c.refs)]) ids.add(r.split(',')[0]);
    for (const s of ids) if (lib.sources.has(s)) (m.get(s) ?? m.set(s, []).get(s)!).push(e.id);
  }
  cites.set(lib, m);
  return m;
}
