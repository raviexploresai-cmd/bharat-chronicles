/** Historical extents and their drawing rules, shared by the atlas, the small maps and the charts. */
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

/** Pigments for states: deep enough to label on ivory, light enough to read on midnight. */
const PIGMENTS = ['#B4472E', '#2F5D8C', '#C08A1E', '#3F7A5B', '#7A4B8C', '#A8643A', '#1F7F86', '#9C3553', '#6C7F2A', '#4C58A6', '#B5742F', '#4F8793', '#8A5A2B', '#7E3F2F', '#5A7F4A', '#A05080'];
const FIXED: Record<string, string> = {
  'maurya-empire': '#B4472E', 'gupta-empire': '#C08A1E', 'mughal-empire': '#3F7A5B', 'delhi-sultanate': '#1F7F86', 'east-india-company': '#A33B4B', 'british-raj': '#A33B4B',
  'maratha-confederacy': '#D07A1E', 'vijayanagara-empire': '#9C3553', cholas: '#B4472E', palas: '#4F8793', rashtrakutas: '#7A4B8C', 'gurjara-pratiharas': '#C08A1E',
  'kushan-empire': '#4C58A6', satavahanas: '#A8643A', 'sikh-empire': '#2F5D8C', 'indus-civilisation': '#A8643A',
};
export function pigment(id: string): string {
  if (!id) return '#8C8778';
  if (FIXED[id]) return FIXED[id];
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return PIGMENTS[(h >>> 0) % PIGMENTS.length];
}
export const at = (list: Extent[], y: number) => list.filter((x) => x.a <= y && x.b >= y);

/** "250BCE", "1525", "-250" → year number */
export function parseYear(s: string): number {
  const m = /^(-?)(\d+)\s*(BCE|CE)?$/i.exec(s.trim());
  if (!m) throw new Error(`Cannot read the year "${s}"`);
  const y = Number(m[2]);
  return m[1] || /^BCE$/i.test(m[3] ?? '') ? -y : y;
}
