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
  /** The line under the title of each section page. */
  sections: {
    period: 'Twelve ages and an epilogue. The dates are handles for grasping a long story. People living through 1206 or 1757 did not feel a page turn.',
    culture: 'Communities known by what they left in the ground: their houses, pots, tools and graves. Archaeologists named most of them, because nobody recorded what they called themselves.',
    polity: 'Seventy-two states, from the cities of the Ganga plain to the princely states of 1947. Each bar runs from the first ruler to the last, as far as the evidence allows. Soft ends mean an uncertain date.',
    person: 'Rulers and rebels, poets, physicians, weavers and mathematicians. Where no portrait was made in a person’s lifetime, the caption says so.',
    place: 'Cave shelters, buried cities, temples, tombs, forts, ports and observatories. Pick a dot on the map, or narrow the list by material, patron, faith or style.',
    event: 'Battles and treaties, and also famines, strikes, marches and excavations. Read down the page in order, or choose a kind of event.',
    tradition: 'How people in the subcontinent have thought about the world, the self, conduct and the divine, and how those traditions argued with each other and changed.',
    knowledge: 'Counting, healing, casting, building and watching the sky. These articles say what is well attested and what later enthusiasm added.',
    art: 'Schools of sculpture and painting, and ways of building, with the workshops and patrons behind them.',
    life: 'What people ate, wore, spoke, sang and celebrated, and the rules that society set for them.',
    trade: 'Monsoon winds, caravan roads, guilds, coins, mills and railways: how goods and money moved, and who gained.',
    work: 'Hymns, edicts, epics, treatises, chronicles and state papers. Each entry explains how the text reached us and how far it can be trusted as evidence.',
    object: 'Things made, used, lost and found again. The photographs show the actual objects, and the details come from the museums that keep them.',
    region: 'The history of the subcontinent told from its regions. Names and boundaries are used for convenience, and most have shifted many times.',
    debate: 'Questions on which careful scholars disagree. Each page sets out the main positions, the evidence behind them, and what might settle the matter.',
  },
  finder: { nothing: 'Nothing here matches all of those choices. Try removing one.' },
} as const;
export type Words = typeof en;
