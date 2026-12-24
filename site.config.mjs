/** The only place that knows the public address and name of the site. Change `url` when the address changes. */
export const SITE = {
  url: 'https://bharat-chronicles.bharat-equity-intelligence.workers.dev',
  name: 'Bharat Chronicles',
  title: 'Bharat Chronicles: The Living History of the Indian Subcontinent',
  tagline: 'Explore the civilisations, kingdoms, people, ideas, cultures and events that shaped the Indian subcontinent.',
};
/** One line per language. English has no prefix; others live under /<code>/ and fall back to English entries. */
export const LOCALES = {
  en: { prefix: '', name: 'English', htmlLang: 'en-GB', dir: 'ltr' },
};
export const DEFAULT_LOCALE = 'en';
