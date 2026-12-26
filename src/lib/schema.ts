/**
 * The content model. Every entry in content/<locale>/<kind>/<id>.md is validated against
 * `entrySchema`; the registries in data/ have their own schemas below.
 * See docs/CONTENT_SCHEMA.md for the field-by-field guide.
 */
import { z } from 'zod';

/** A kind decides an entry's section, URL and page template. */
export const KINDS = {
  period: { path: 'ages', one: 'Age', many: 'Ages' },
  culture: { path: 'cultures', one: 'Civilisation or culture', many: 'Civilisations and archaeological cultures' },
  polity: { path: 'states', one: 'State or dynasty', many: 'Empires, kingdoms and dynasties' },
  person: { path: 'people', one: 'Biography', many: 'People' },
  place: { path: 'places', one: 'Site or monument', many: 'Sites and monuments' },
  event: { path: 'events', one: 'Event', many: 'Battles, movements and events' },
  tradition: { path: 'traditions', one: 'Tradition', many: 'Religion and philosophy' },
  knowledge: { path: 'knowledge', one: 'Knowledge', many: 'Science and knowledge' },
  art: { path: 'arts', one: 'Art tradition', many: 'Art and architecture' },
  life: { path: 'life', one: 'Everyday life', many: 'Everyday life, language and society' },
  trade: { path: 'trade', one: 'Trade and economy', many: 'Trade and economy' },
  work: { path: 'works', one: 'Text or document', many: 'Texts, inscriptions and documents' },
  object: { path: 'objects', one: 'Object', many: 'Objects' },
  region: { path: 'regions', one: 'Region', many: 'Regional histories' },
  debate: { path: 'debates', one: 'Open question', many: 'Open questions' },
} as const;
export type Kind = keyof typeof KINDS;
export const KIND_IDS = Object.keys(KINDS) as [Kind, ...Kind[]];

/** The controlled vocabulary of entity types, each filed under one kind or one registry. */
export const TYPES = {
  // periods and cultures
  'historical-period': ['period', 'Historical period'],
  'prehistoric-culture': ['culture', 'Prehistoric culture'],
  civilisation: ['culture', 'Civilisation'],
  'archaeological-culture': ['culture', 'Archaeological culture'],
  // states
  'political-entity': ['polity', 'Political entity'],
  confederacy: ['polity', 'Confederacy'],
  kingdom: ['polity', 'Kingdom'],
  empire: ['polity', 'Empire'],
  sultanate: ['polity', 'Sultanate'],
  dynasty: ['polity', 'Dynasty'],
  company: ['polity', 'Chartered company'],
  // people
  ruler: ['person', 'Ruler'],
  'political-leader': ['person', 'Political leader'],
  'military-leader': ['person', 'Military leader'],
  personality: ['person', 'Historical figure'],
  reformer: ['person', 'Reformer'],
  philosopher: ['person', 'Philosopher'],
  'religious-thinker': ['person', 'Religious thinker'],
  scientist: ['person', 'Scientist'],
  mathematician: ['person', 'Mathematician'],
  physician: ['person', 'Physician'],
  artist: ['person', 'Artist'],
  artisan: ['person', 'Artisan'],
  writer: ['person', 'Writer'],
  // events
  battle: ['event', 'Battle'],
  war: ['event', 'War'],
  'political-event': ['event', 'Political event'],
  'social-movement': ['event', 'Social movement'],
  'political-movement': ['event', 'Political movement'],
  famine: ['event', 'Famine'],
  epidemic: ['event', 'Epidemic'],
  discovery: ['event', 'Archaeological discovery'],
  // trade
  'trade-network': ['trade', 'Trade network'],
  'trade-route': ['trade', 'Trade route'],
  economy: ['trade', 'Economic history'],
  // places
  'historical-location': ['place', 'Historical location'],
  settlement: ['place', 'Ancient settlement'],
  city: ['place', 'Historic city'],
  'archaeological-site': ['place', 'Archaeological site'],
  monument: ['place', 'Monument'],
  temple: ['place', 'Temple'],
  stupa: ['place', 'Stupa'],
  monastery: ['place', 'Monastery'],
  mosque: ['place', 'Mosque'],
  church: ['place', 'Church'],
  tomb: ['place', 'Tomb'],
  fort: ['place', 'Fort'],
  palace: ['place', 'Palace'],
  caves: ['place', 'Rock-cut caves'],
  garden: ['place', 'Garden'],
  port: ['place', 'Port'],
  // objects
  sculpture: ['object', 'Sculpture'],
  coin: ['object', 'Coin'],
  artefact: ['object', 'Artefact'],
  painting: ['object', 'Painting'],
  photograph: ['object', 'Historical photograph'],
  'historical-map': ['object', 'Historical map'],
  textile: ['object', 'Textile'],
  arms: ['object', 'Arms and armour'],
  'manuscript-folio': ['object', 'Manuscript'],
  // works
  manuscript: ['work', 'Manuscript tradition'],
  inscription: ['work', 'Inscription'],
  'historical-document': ['work', 'Historical document'],
  'literary-work': ['work', 'Literary work'],
  'religious-text': ['work', 'Religious text'],
  'scientific-text': ['work', 'Scientific text'],
  chronicle: ['work', 'Chronicle'],
  // ideas and society
  'philosophical-school': ['tradition', 'Philosophical school'],
  'religious-tradition': ['tradition', 'Religious tradition'],
  'religious-movement': ['tradition', 'Religious movement'],
  science: ['knowledge', 'Science'],
  technology: ['knowledge', 'Technology'],
  language: ['life', 'Language'],
  'cultural-practice': ['life', 'Cultural practice'],
  society: ['life', 'Society'],
  'architectural-style': ['art', 'Architectural style'],
  'art-tradition': ['art', 'Art tradition'],
  'regional-history': ['region', 'Regional history'],
  'historical-claim': ['debate', 'Historical claim'],
} as const satisfies Record<string, readonly [Kind, string]>;
export type EntityType = keyof typeof TYPES;
export const TYPE_IDS = Object.keys(TYPES) as [EntityType, ...EntityType[]];

/** How firmly a statement stands. Shown as a labelled mark in every "How we know" ledger. */
export const EVIDENCE = {
  documented: { label: 'Directly documented', note: 'Stated in a surviving contemporary record.' },
  archaeological: { label: 'Archaeologically supported', note: 'Rests on excavated or dated material remains.' },
  scholarly: { label: 'Broad scholarly agreement', note: 'An inference most specialists accept from several kinds of evidence.' },
  traditional: { label: 'Traditionally recorded', note: 'Known from later texts or community tradition, not contemporary evidence.' },
  disputed: { label: 'Disputed', note: 'Specialists disagree, and the evidence allows more than one reading.' },
  approximate: { label: 'Approximate', note: 'The date, number or extent is an estimate.' },
  unknown: { label: 'Unknown', note: 'The surviving evidence does not answer this.' },
} as const;
export type Evidence = keyof typeof EVIDENCE;

/** Relationship vocabulary: declared on one entry, shown from both ends. */
export const RELATIONS = {
  'part-of': { label: 'Part of', inverse: 'includes' },
  includes: { label: 'Includes', inverse: 'part-of' },
  ruled: { label: 'Ruled', inverse: 'ruler' },
  ruler: { label: 'Rulers', inverse: 'ruled' },
  founded: { label: 'Founded', inverse: 'founder' },
  founder: { label: 'Founder', inverse: 'founded' },
  'child-of': { label: 'Child of', inverse: 'parent-of' },
  'parent-of': { label: 'Parent of', inverse: 'child-of' },
  spouse: { label: 'Married to', inverse: 'spouse' },
  succeeded: { label: 'Succeeded', inverse: 'succeeded-by' },
  'succeeded-by': { label: 'Succeeded by', inverse: 'succeeded' },
  capital: { label: 'Capitals', inverse: 'capital-of' },
  'capital-of': { label: 'Capital of', inverse: 'capital' },
  built: { label: 'Built or commissioned', inverse: 'built-by' },
  'built-by': { label: 'Built or commissioned by', inverse: 'built' },
  fought: { label: 'Fought in', inverse: 'combatant' },
  combatant: { label: 'Combatants', inverse: 'fought' },
  joined: { label: 'Took part in', inverse: 'participant' },
  participant: { label: 'Participants', inverse: 'joined' },
  at: { label: 'Place', inverse: 'setting-of' },
  'setting-of': { label: 'Linked with this place', inverse: 'at' },
  'found-at': { label: 'Found at', inverse: 'finds' },
  finds: { label: 'Finds', inverse: 'found-at' },
  wrote: { label: 'Wrote', inverse: 'author' },
  author: { label: 'Author', inverse: 'wrote' },
  'taught-by': { label: 'Student of', inverse: 'taught' },
  taught: { label: 'Teacher of', inverse: 'taught-by' },
  follows: { label: 'Religion and thought', inverse: 'adherent' },
  adherent: { label: 'Associated people and states', inverse: 'follows' },
  'evidence-for': { label: 'Evidence for', inverse: 'evidence' },
  evidence: { label: 'Evidence', inverse: 'evidence-for' },
  shaped: { label: 'Influenced', inverse: 'shaped-by' },
  'shaped-by': { label: 'Influenced by', inverse: 'shaped' },
  opposed: { label: 'Rivals and opponents', inverse: 'opposed' },
  'led-to': { label: 'Led to', inverse: 'caused-by' },
  'caused-by': { label: 'Followed from', inverse: 'led-to' },
  'traded-with': { label: 'Traded with', inverse: 'traded-with' },
  contemporary: { label: 'Contemporaries', inverse: 'contemporary' },
  see: { label: 'Related', inverse: 'see' },
} as const;
export type Relation = keyof typeof RELATIONS;
export const RELATION_IDS = Object.keys(RELATIONS) as [Relation, ...Relation[]];

export const STREAMS = {
  political: 'Politics and power',
  culture: 'Culture and society',
  religion: 'Religion',
  science: 'Science and technology',
  literature: 'Literature',
  art: 'Art and architecture',
  trade: 'Trade and economy',
  social: 'Social history',
  archaeology: 'Archaeology',
  colonial: 'Colonial rule',
} as const;
export type Stream = keyof typeof STREAMS;

export const STATUSES = ['planned', 'research', 'researched', 'reviewed', 'published', 'needs-revision'] as const;

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'use lower-case-words-with-hyphens');
const ids = z.array(slug).default([]);

export const claimSchema = z.object({
  text: z.string().min(10),
  is: z.enum(Object.keys(EVIDENCE) as [Evidence, ...Evidence[]]),
  why: z.string().min(5),
  refs: z.array(z.string()).default([]),
});

export const entrySchema = z.object({
  title: z.string().min(2),
  type: z.enum(TYPE_IDS),
  alt: z.array(z.string()).default([]),
  /** Years: negative = BCE. `dates` is the wording readers see. */
  start: z.number().int().optional(),
  end: z.number().int().optional(),
  dates: z.string().optional(),
  circa: z.boolean().default(false),
  period: ids,
  regions: ids,
  summary: z.string().min(40).max(330),
  hero: slug.optional(),
  images: ids,
  facts: z.record(z.string(), z.string()).default({}),
  place: z.object({
    lat: z.number().min(-15).max(50), lon: z.number().min(25).max(125),
    name: z.string().optional(), country: z.string().optional(), certainty: z.string().optional(),
  }).optional(),
  /** Facets for the monument, artefact and document explorers. */
  facets: z.record(z.string(), z.string()).default({}),
  rel: z.partialRecord(z.enum(RELATION_IDS), z.array(slug)).default({}),
  claims: z.array(claimSchema).default([]),
  refs: z.array(z.string()).default([]),
  stream: z.enum(Object.keys(STREAMS) as [Stream, ...Stream[]]).optional(),
  /** 1 = always visible on the timeline, 3 = only when zoomed in. */
  weight: z.number().int().min(1).max(3).default(2),
  status: z.enum(STATUSES).default('published'),
  reviewed: z.string().default('2026-12-23'),
}).strict();
export type EntryData = z.infer<typeof entrySchema>;

export const sourceSchema = z.object({
  id: slug,
  kind: z.enum(['primary', 'book', 'article', 'chapter', 'report', 'museum', 'reference', 'web', 'data']),
  by: z.string().optional(),
  title: z.string(),
  in: z.string().optional(),
  pub: z.string().optional(),
  year: z.union([z.number(), z.string()]).optional(),
  url: z.url().optional(),
  doi: z.string().optional(),
  isbn: z.string().optional(),
  note: z.string().optional(),
  /** How the bibliographic record was confirmed, and when. */
  checked: z.string(),
}).strict();
export type Source = z.infer<typeof sourceSchema>;

export const ASSET_FOLDERS = ['archaeology', 'artefacts', 'coins', 'sculptures', 'monuments', 'temples', 'forts', 'paintings',
  'manuscripts', 'inscriptions', 'historical-maps', 'historical-photographs', 'documents', 'illustrations', '3d-models', 'regional-history'] as const;

/** What a person writes in data/images.yaml. */
export const imageSchema = z.object({
  id: slug,
  folder: z.enum(ASSET_FOLDERS),
  period: slug,
  title: z.string().min(3),
  /** What the picture shows, for people who cannot see it. */
  alt: z.string().min(12),
  caption: z.string().min(12),
  /** About the thing shown: when it was made, where, of what, and where it is kept. */
  made: z.string().optional(),
  place: z.string().optional(),
  collection: z.string().optional(),
  accession: z.string().optional(),
  material: z.string().optional(),
  dimensions: z.string().optional(),
  /** Maker of the picture, or of the work when a flat work is reproduced. */
  creator: z.string(),
  photographed: z.string().optional(),
  licence: z.string(),
  licenceUrl: z.url(),
  credit: z.string().optional(),
  source: z.url(),
  file: z.string().optional(),
  retrieved: z.string(),
  verification: z.enum(['museum-record', 'photographer-record', 'archive-record', 'needs-check']),
  /** CSS object-position for tight crops. */
  focus: z.string().optional(),
  note: z.string().optional(),
}).strict();
/** The same record after `npm run images` has measured the file. */
export const assetSchema = imageSchema.extend({
  w: z.number(), h: z.number(),
  sizes: z.array(z.number()).min(1),
  tone: z.string(),
  sha1: z.string(),
}).strict();
export type Asset = z.infer<typeof assetSchema>;
