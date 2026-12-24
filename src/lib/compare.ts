/** The comparison table: nine societies under the same fourteen headings (data/compare.yaml). */
import { parse } from 'yaml';
import { z } from 'zod';
import text from '../../data/compare.yaml?raw';

const base = z.object({ id: z.string(), name: z.string(), short: z.string(), years: z.tuple([z.number().int(), z.number().int()]), pic: z.string() });
const file = z.object({ topics: z.record(z.string(), z.string()), subjects: z.array(base.catchall(z.string())) });
const data = file.parse(parse(text));

export const topics = Object.entries(data.topics).map(([id, name]) => ({ id, name }));
export const subjects = data.subjects.map((s) => {
  const cells = Object.fromEntries(topics.map((t) => {
    const v = (s as Record<string, unknown>)[t.id];
    if (typeof v !== 'string' || v.length < 20) throw new Error(`data/compare.yaml: ${s.id} has nothing under "${t.name}"`);
    return [t.id, v];
  }));
  return { id: s.id, name: s.name, short: s.short, years: s.years, pic: s.pic, cells };
});
