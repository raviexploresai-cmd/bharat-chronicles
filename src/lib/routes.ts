/** Languages and addresses. Every page asks here for its paths, so adding a language adds its pages. */
import { LOCALES, DEFAULT_LOCALE } from '../../site.config.mjs';
import { KINDS } from './schema.ts';
import type { Kind } from './schema.ts';

export type Locale = keyof typeof LOCALES;
export const locales = Object.keys(LOCALES) as Locale[];
export { LOCALES, DEFAULT_LOCALE };

/** getStaticPaths for a page that exists once per language. */
export const perLocale = () => locales.map((locale) => ({ params: { lang: LOCALES[locale].prefix || undefined }, props: { locale } }));

/** Site-relative address of a page in a language: link('en', '/atlas/'). */
export const link = (locale: Locale, path: string) => (LOCALES[locale].prefix ? `/${LOCALES[locale].prefix}${path}` : path);
export const kindPath = (kind: Kind) => `/${KINDS[kind].path}/`;
export const KIND_BY_PATH = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [v.path, k])) as Record<string, Kind>;
