/** The relief model: views and labels (data/land.yaml), with their places on the map. */
import { parse } from 'yaml';
import { z } from 'zod';
import text from '../../data/land.yaml?raw';
import { project } from './projection.ts';

const at = z.tuple([z.number().min(60).max(100), z.number().min(4).max(40)]);
const file = z.object({
  views: z.array(z.object({ id: z.string(), title: z.string(), look: at, from: z.number().min(0).max(360), far: z.number(), high: z.number().min(8).max(85), text: z.string(), labels: z.array(z.string()) }).strict()),
  labels: z.record(z.string(), z.object({ name: z.string(), at, kind: z.enum(['range', 'region', 'sea', 'peak', 'pass', 'town', 'river']) }).strict()),
}).strict();
const data = file.parse(parse(text));
for (const v of data.views) for (const l of v.labels) if (!data.labels[l]) throw new Error(`data/land.yaml: ${v.id} uses the unknown label "${l}"`);

export const views = data.views.map((v) => ({ ...v, look: project(...v.look) }));
export const labels = Object.entries(data.labels).map(([id, l]) => ({ id, name: l.name, kind: l.kind, at: project(...l.at) }));
export interface LandData { views: Pick<(typeof views)[number], 'id' | 'look' | 'from' | 'far' | 'high' | 'labels'>[]; labels: typeof labels }
