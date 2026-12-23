import { en } from './en.ts';
import type { Words } from './en.ts';
import type { Locale } from '../lib/routes.ts';

const words: Record<Locale, Words> = { en };
export const t = (locale: Locale): Words => words[locale];
