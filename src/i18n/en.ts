/** Interface words. To add a language, copy this file, translate the values and register it in src/i18n/index.ts. */
export const en = {
  skip: 'Skip to the content',
  menu: 'Menu',
  search: 'Search',
  theme: 'Switch between light and dark',
  nav: { ages: 'Ages', atlas: 'Atlas', timeline: 'Timeline', explore: 'Explore', collections: 'Collections', discover: 'Discover', about: 'About' },
  footer: {
    explore: 'Explore', collections: 'Collections', project: 'About the project',
    note: 'Text drafted with AI assistance from the sources cited on each page and not yet reviewed by outside specialists. Pictures keep the licences shown beside them.',
  },
  article: {
    facts: 'At a glance', contents: 'On this page', howWeKnow: 'How we know', howWeKnowNote: 'What each main statement rests on, and how firmly.',
    connections: 'Connections', sources: 'Sources', further: 'Read next', mentioned: 'Also mentioned in', where: 'Where', when: 'When', reviewed: 'Last checked on', gallery: 'Pictures',
    openAtlas: 'Open in the atlas', openGraph: 'See this in the web of connections', previous: 'Earlier', next: 'Later', of: 'of',
  },
} as const;
export type Words = typeof en;
