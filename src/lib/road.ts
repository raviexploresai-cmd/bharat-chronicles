/** The road to 1947: chapters and the events on its five tracks (data/road.yaml). */
import { parse } from 'yaml';
import { z } from 'zod';
import text from '../../data/road.yaml?raw';

const file = z.object({
  tracks: z.record(z.string(), z.string()),
  chapters: z.array(z.object({
    id: z.string(), years: z.string(), title: z.string(), pic: z.string(), text: z.string(),
    events: z.array(z.object({ y: z.number().int(), track: z.string(), id: z.string(), /** Shown instead of the entry's own title. */ name: z.string().optional(), pic: z.string().optional(), say: z.string().min(10) }).strict()),
  }).strict()),
}).strict();

const data = file.parse(parse(text));
export const tracks = Object.entries(data.tracks).map(([id, name]) => ({ id, name }));
export const chapters = data.chapters;
for (const c of chapters) for (const e of c.events) if (!data.tracks[e.track]) throw new Error(`data/road.yaml: ${e.id} is on the unknown track "${e.track}"`);
