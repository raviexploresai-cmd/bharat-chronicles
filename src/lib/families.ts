/** Dynastic families: read from data/genealogies, checked, and laid out along a time axis so that no line of descent crosses a life. */
import { parse } from 'yaml';
import { z } from 'zod';

export const LINKS = {
  contemporary: { label: 'Named in a record of the time', short: 'Recorded at the time' },
  accepted: { label: 'Accepted by historians, not stated in a record of the time', short: 'Accepted by historians' },
  tradition: { label: 'Known from later tradition', short: 'Later tradition' },
  disputed: { label: 'Disputed or unknown', short: 'Disputed or unknown' },
} as const;
export type LinkKind = keyof typeof LINKS;

const span = z.tuple([z.number().int(), z.number().int()]);
const personSchema = z.object({
  id: z.string(), name: z.string(), entry: z.string().optional(), f: z.boolean().default(false),
  born: z.number().int().optional(), died: z.number().int().optional(), reign: z.array(span).default([]),
  /** Where the life is drawn from when no birth year is known; for a marriage, the year of it. Never printed as a date. */
  at: z.number().int().optional(), /** The same for an unrecorded death. */ till: z.number().int().optional(), guess: z.boolean().default(false),
  soft: z.boolean().default(false), regent: z.boolean().default(false),
  of: z.string().optional(), rel: z.string().optional(), with: z.string().optional(), mother: z.string().optional(),
  link: z.enum(Object.keys(LINKS) as [LinkKind, ...LinkKind[]]).optional(), why: z.string().optional(),
}).strict();
const familySchema = z.object({ id: z.string(), title: z.string(), state: z.string(), age: z.string(), from: z.number(), to: z.number(), intro: z.string(), refs: z.array(z.string()).min(1), people: z.array(personSchema).min(3) }).strict();
export type Person = z.infer<typeof personSchema>;
export type Family = z.infer<typeof familySchema>;

export interface Row { p: Person; row: number; a: number; b: number; soft: boolean; open: boolean; /** where the line from the parent or partner comes down */ x?: number; from?: number }
export interface Chart { family: Family; rows: Row[]; ticks: number[] }

const files = import.meta.glob<string>('../../data/genealogies/*.yaml', { query: '?raw', import: 'default', eager: true });

const start = (p: Person) => p.born ?? p.at ?? p.reign[0][0];
const end = (p: Person) => p.died ?? p.reign.at(-1)?.[1] ?? p.till ?? start(p);

/** Children come youngest first, and partners go directly above. With starts growing to the right, every line then falls through empty space. */
export function layout(family: Family): Chart {
  const byId = new Map(family.people.map((p) => [p.id, p])), rows: Row[] = [], problems: string[] = [];
  const kids = (id: string) => family.people.filter((p) => p.of === id).sort((a, b) => start(b) - start(a));
  const mates = (id: string) => family.people.filter((p) => p.with === id).sort((a, b) => b.at! - a.at!);
  const put = (p: Person, x?: number, parent?: string) => {
    for (const m of mates(p.id)) rows.push({ p: m, row: rows.length, a: start(m), b: end(m), soft: m.soft || m.born === undefined, open: m.till !== undefined, x: m.at, from: -1 });
    const mine = rows.length;
    rows.push({ p, row: mine, a: start(p), b: end(p), soft: p.soft || p.born === undefined, open: p.till !== undefined, x, from: parent ? rows.findIndex((r) => r.p.id === parent) : undefined });
    for (const r of rows) if (r.from === -1 && r.p.with === p.id) r.from = mine;
    for (const k of kids(p.id)) {
      if (start(k) < start(p) || start(k) > end(p) + 1) problems.push(`${k.id} starts at ${start(k)}, outside the life of ${p.id} (${start(p)} to ${end(p)})`);
      put(k, start(k), p.id);
    }
  };
  for (const p of family.people) {
    if ((p.of && !byId.has(p.of)) || (p.with && !byId.has(p.with))) problems.push(`${p.id}: unknown relative`);
    if (p.with && p.at === undefined) problems.push(`${p.id}: a marriage needs "at"`);
    if ((p.of || p.with) && !(p.link && p.why)) problems.push(`${p.id}: say how firm the link is, and why`);
    if (!p.of && !p.with) put(p);
  }
  if (rows.length !== family.people.length) problems.push(`${family.people.length - rows.length} people are not attached`);
  if (problems.length) throw new Error(`data/genealogies/${family.id}.yaml: ${problems.join('; ')}`);
  const step = [10, 20, 25, 50, 100].find((s) => (family.to - family.from) / s <= 9)!, ticks = [];
  for (let y = Math.ceil(family.from / step) * step; y <= family.to; y += step) ticks.push(y || 1);
  return { family, rows, ticks };
}

export const charts = (): Chart[] => Object.values(files).map((t) => layout(familySchema.parse(parse(t)))).sort((a, b) => a.family.from - b.family.from);
