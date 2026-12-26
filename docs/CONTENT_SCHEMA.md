# Content schema

Everything the site says is in text files. This page explains how to write them. The rules are enforced by `src/lib/schema.ts`, and `npm run check:data` reports every mistake with the name of the file.

## Where things are

| Path | Holds |
| --- | --- |
| `content/<language>/<kind>/<id>.md` | One entry per file. The file name is the entry's id, and also its web address. |
| `data/sources.yaml` | The register of sources |
| `data/images.yaml` | The register of pictures. `data/assets.json` is made from it by `npm run images`; do not edit that one |
| `data/home.yaml` | What the front page shows |
| `data/road.yaml`, `compare.yaml`, `discover.yaml`, `land.yaml` | The road to 1947, the comparison, the six activities, the relief model |
| `data/genealogies/*.yaml` | Eight family charts |
| `data/atlas/*.yaml` | Outlines, capitals, routes, moments (see [MAP_DATA_METHODOLOGY](MAP_DATA_METHODOLOGY.md)) |

## Kinds and types

The folder gives the **kind**, which decides the section and the address. The field `type` gives the finer sort. There are 15 kinds and 79 types, and 77 of the types are in use.

| Kind | Address | Types |
| --- | --- | --- |
| `period` | `/ages/` | historical-period |
| `culture` | `/cultures/` | prehistoric-culture, civilisation, archaeological-culture |
| `polity` | `/states/` | political-entity, confederacy, kingdom, empire, sultanate, dynasty, company |
| `person` | `/people/` | ruler, political-leader, military-leader, personality, reformer, philosopher, religious-thinker, scientist, mathematician, physician, artist, artisan, writer |
| `place` | `/places/` | historical-location, settlement, city, archaeological-site, monument, temple, stupa, monastery, mosque, church, tomb, fort, palace, caves, garden, port |
| `event` | `/events/` | battle, war, political-event, social-movement, political-movement, famine, epidemic, discovery |
| `tradition` | `/traditions/` | philosophical-school, religious-tradition, religious-movement |
| `knowledge` | `/knowledge/` | science, technology |
| `art` | `/arts/` | architectural-style, art-tradition |
| `life` | `/life/` | language, cultural-practice, society |
| `trade` | `/trade/` | trade-network, trade-route, economy |
| `work` | `/works/` | manuscript, inscription, historical-document, literary-work, religious-text, scientific-text, chronicle |
| `object` | `/objects/` | sculpture, coin, artefact, painting, photograph, historical-map, textile, arms, manuscript-folio |
| `region` | `/regions/` | regional-history |
| `debate` | `/debates/` | historical-claim |

Four sorts of record from the original brief are registers or data, not pages: sources, picture records, relationships, and the atlas outlines.

## An entry

```markdown
---
title: The Hoysalas
type: dynasty
start: 1026
end: 1343
dates: about 1026 to 1343 CE
circa: true
period: [regional-kingdoms, sultanates-vijayanagara]
regions: [karnataka, tamil-region]
summary: A hill family of the Western Ghats who became kings of southern Karnataka …
hero: halebidu
images: [halebidu-frieze, belur]
facts:
  Capitals: "Belur, then Dwarasamudra (Halebidu)"
rel:
  capital: [belur-halebidu]
  opposed: [cholas, yadavas]
stream: political
weight: 3
---

The Hoysalas began as chiefs in the forests of Malnad, serving the [[kalyani-chalukyas]] …
Three of these ensembles joined the World Heritage List in 2023 [@unesco-1670].
```

| Field | Needed | Meaning |
| --- | --- | --- |
| `title`, `type`, `summary` | yes | The summary has 40 to 330 letters. It is the lead of the page, the text in lists, and what search engines show, so no two may be the same. |
| `alt` | | Other names. Search finds them. |
| `start`, `end` | | Years as whole numbers. BCE years are negative: `-261`. They place the entry on the timeline. |
| `dates` | | The wording readers see, with its doubt: "about 268 to 232 BCE" |
| `circa` | | `true` softens the ends of the bar on the timeline |
| `period`, `regions` | | Ids of ages and regions. The first age gives the page its colour. |
| `hero`, `images` | | Ids from the picture register |
| `facts` | | The box "At a glance". Any label, any text. |
| `place` | | `lat`, `lon`, and if useful `name`, `country` (today's), `certainty` |
| `facets` | | Extra filters for places, objects and texts, such as `material` and `faith` |
| `rel` | | Relationships, see below |
| `claims` | | The ledger "How we know", see below |
| `refs` | | Sources that support the whole entry |
| `stream`, `weight` | | The row on the timeline, and how early it appears: 1 always, 3 only when zoomed in |
| `status` | | `planned`, `research`, `researched`, `reviewed`, `published`, `needs-revision`. Only published entries are shown. |
| `reviewed` | | The date of the last check |

### Marks in the text

| Write | Get |
| --- | --- |
| `[[ashoka]]` or `[[ashoka\|the emperor]]` | A link to an entry |
| `[@thapar-2002]` or `[@a; @b]` | A numbered note |
| `![[halebidu-frieze]]` alone on a line | A picture across the column, with its caption and credit. `![[id\|left]]` and `![[id\|right]]` put it beside the text, `![[id\|tall]]` makes an upright one smaller |
| `::map 250BCE maurya-empire` alone on a line | A map of one or more states in that year, from the outlines of the atlas. The build stops if one of them is not drawn then. A state drawn in several parts goes by the title of its entry |
| `\| King \| Reigned \|` and so on | A table, as usual in Markdown. Inside a table the words of a link follow a backslash and a bar: `[[id\\|words]]` |

## Relationships

Write each one once, on either entry. The site shows it from both ends in the right words.

`part-of/includes`, `ruled/ruler`, `founded/founder`, `child-of/parent-of`, `spouse`, `succeeded/succeeded-by`, `capital/capital-of`, `built/built-by`, `fought/combatant`, `joined/participant`, `at/setting-of`, `found-at/finds`, `wrote/author`, `taught-by/taught`, `follows/adherent`, `evidence-for/evidence`, `shaped/shaped-by`, `opposed`, `led-to/caused-by`, `traded-with`, `contemporary`, `see`.

## Statements and their evidence

```yaml
claims:
  - text: Ashoka conquered Kalinga in the ninth year of his reign.
    is: documented
    why: He says so himself in Rock Edict XIII.
    refs: [hultzsch-1925]
```

`is` takes one of seven words: `documented`, `archaeological`, `scholarly`, `traditional`, `disputed`, `approximate`, `unknown`. [HISTORICAL_RESEARCH_STANDARDS](HISTORICAL_RESEARCH_STANDARDS.md) says when to use which.

## A source

```yaml
- id: "thapar-2002"
  kind: "book"           # primary, book, chapter, article, report, museum, reference, web, data
  by: "Romila Thapar"
  title: "The Penguin History of Early India: From the Origins to AD 1300"
  pub: "Penguin Books"
  year: 2002
  isbn: "978-0-14-302989-2"
  checked: "Where the record was confirmed, and when"
```

`checked` cannot be left out.

## A picture

Put the original in `originals/<id>.jpg` (the folder is not stored on GitHub), add a record to `data/images.yaml`, and run `npm run images`. The command makes WebP files in up to three widths and a small square, measures them, and rewrites [ASSET_ATTRIBUTION](ASSET_ATTRIBUTION.md).

A record needs `id`, `folder`, `period`, `title`, `alt` (what the picture shows, for people who cannot see it), `caption`, `creator`, `licence`, `licenceUrl`, `source`, `retrieved` and `verification`. Museum objects also carry `made`, `place`, `collection`, `accession`, `material` and `dimensions`. `focus`, for example `"96% 50%"`, says which part stays in view when the picture is cut to another shape.

## Another language

1. Add a line to `LOCALES` in `site.config.mjs`, for example `hi: { prefix: 'hi', name: 'हिन्दी', htmlLang: 'hi', dir: 'ltr' }`.
2. Copy `src/i18n/en.ts` to `src/i18n/hi.ts` and translate it.
3. Put translated entries in `content/hi/`, with the same file names.

Addresses then begin with `/hi/`, and an entry that has no translation yet is shown in English. This path is built and typed, but it has not been used with a real second language, and some page templates still hold English sentences of their own. Expect to move those into `src/i18n/` during the first translation.
