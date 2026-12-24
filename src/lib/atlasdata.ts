/** Historical extents and their drawing rules, shared by the atlas, the small maps and the charts. */
import pigments from '../../data/atlas/pigments.json' with { type: 'json' };

export interface Extent {
  /** entry id, or '' for a neighbour without an article */
  e: string;
  /** label */
  n: string;
  /** first and last year drawn, negative for BCE */
  a: number; b: number;
  k: ExtentKind;
  d: string;
  /** label point, width of the shape there, area in km² */
  c: [number, number]; w: number; s: number;
  /** drawn by this project, not taken from the dataset */
  own?: 1;
}
export interface ExtentFile { source: string; notes: Record<string, string>; extents: Extent[] }

export const EXTENT_KINDS = {
  documented: { label: 'Documented extent', note: 'Borders fixed by treaties, surveys or administrative records.' },
  approximate: { label: 'Approximate extent', note: 'Inscriptions, coins or chronicles fix the core. The edge is an estimate.' },
  reconstruction: { label: 'Scholarly reconstruction', note: 'An outline inferred from scattered or later evidence.' },
  subordinate: { label: 'Tributary or dependent', note: 'Rulers who kept their thrones under another power.' },
  influence: { label: 'Zone of influence', note: 'Claims, raids or alliances, without steady government.' },
  contested: { label: 'Contested ground', note: 'Land that changed hands or was claimed by more than one state.' },
  core: { label: 'Core area only', note: 'A sketch of the heartland. The outer limits are not known.' },
  neighbour: { label: 'Neighbouring state', note: 'Shown for orientation. Not covered by an article.' },
} as const;
export type ExtentKind = keyof typeof EXTENT_KINDS;

/** The colour of a state on every map and chart, spread by tools/map/pigments.mjs so that neighbours differ. */
export const pigment = (id: string): string => (id ? ((pigments as Record<string, string>)[id] ?? '#8A5A2B') : '#8C8778');
export const at = (list: Extent[], y: number) => list.filter((x) => x.a <= y && x.b >= y);

/** "250BCE", "1525", "-250" → year number */
export function parseYear(s: string): number {
  const m = /^(-?)(\d+)\s*(BCE|CE)?$/i.exec(s.trim());
  if (!m) throw new Error(`Cannot read the year "${s}"`);
  const y = Number(m[2]);
  return m[1] || /^BCE$/i.test(m[3] ?? '') ? -y : y;
}
