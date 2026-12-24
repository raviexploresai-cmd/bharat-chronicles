import { byDate, live } from './library.ts';
import type { Entry, Library } from './library.ts';
/** What belongs on a timeline: everything dated, except frames (ages, regions) and questions. */
export const timelineEntries = (lib: Library): Entry[] => [...lib.entries.values()].filter((e) => live(e) && e.start !== undefined && e.stream && !['period', 'region', 'debate'].includes(e.kind)).sort(byDate);
