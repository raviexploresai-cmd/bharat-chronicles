/** The activities under /discover/ (data/discover.yaml), checked against the entries they draw on. */
import { parse } from 'yaml';
import { z } from 'zod';
import text from '../../data/discover.yaml?raw';

const head = { title: z.string(), lead: z.string(), deck: z.string() };
const side = z.object({ pic: z.string(), label: z.string(), t: z.array(z.number()).length(6).default([1, 0, 0, 1, 0, 0]) }).strict();
const choice = { id: z.string(), name: z.string(), not: z.array(z.string()).length(3), how: z.string() };
const file = z.object({
  dates: z.object({ ...head, items: z.array(z.object({ id: z.string(), how: z.string() }).strict()) }).strict(),
  buildings: z.object({ ...head, ask: z.string(), items: z.array(z.object({ ...choice, pic: z.string() }).strict()) }).strict(),
  details: z.object({ ...head, ask: z.string(), items: z.array(z.object({ ...choice, x: z.number().min(0).max(100), y: z.number().min(0).max(100), z: z.number().min(1.5).max(6) }).strict()) }).strict(),
  rulers: z.object({ ...head, sets: z.array(z.object({ title: z.string(), extra: z.array(z.string()), items: z.array(z.object({ id: z.string(), how: z.string() }).strict()) }).strict()) }).strict(),
  cases: z.object({ ...head, items: z.array(z.object({
    id: z.string(), title: z.string(), pic: z.string(), intro: z.string(),
    steps: z.array(z.object({ say: z.string(), ask: z.string(), options: z.array(z.object({ t: z.string(), ok: z.boolean().default(false), r: z.string() }).strict()).length(3).refine((l) => l.filter((o) => o.ok).length === 1, 'one option of each step is the best one') }).strict()),
  }).strict()) }).strict(),
  maps: z.object({ ...head, items: z.array(z.object({ key: z.string(), name: z.string(), frame: z.string(), a: side, b: side, ask: z.string(), look: z.array(z.string()) }).strict()) }).strict(),
}).strict();

export const discover = file.parse(parse(text));
export type Game = keyof typeof discover;
export const GAMES: Game[] = ['dates', 'buildings', 'details', 'rulers', 'cases', 'maps'];
/** Four answers in a fixed but unpredictable order, so that the page is the same at every build. */
export const mixed = (right: string, wrong: string[]) => [right, ...wrong].map((t) => [[...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7), t] as const).sort((a, b) => a[0] - b[0]).map(([, t]) => ({ t, ok: t === right }));
