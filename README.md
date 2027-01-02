# Bharat Chronicles

**The living history of the Indian subcontinent.** A free encyclopaedia and historical atlas, from the first stone tools to August 1947, with a short epilogue.

**Read it: <https://bharat-chronicles.bharat-equity-intelligence.workers.dev>**

The site is a folder of ordinary web pages. It needs no server, database, account, API key or paid service, now or later.

## What is in it

| | |
| --- | --- |
| Articles | 879 entries, about 258,000 words, in 15 sections |
| Links between them | 4,611 recorded relationships |
| Pictures | 1,046, all openly licensed or in the public domain, each with its source and licence |
| Sources | 1,492 cited, from a register of 1,640 |
| Atlas | 1,379 dated outlines of states, 21 routes, capitals, sites, inscriptions and events, 10,000 BCE to 1947 |
| Tools | Timeline, web of connections, comparison, family charts, road to 1947, relief model, six activities, search |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.23.4 or newer.

```bash
npm ci            # once, to install the libraries
npm run dev       # work on the site: http://localhost:4321 (search works only after a build)
npm run build     # check the data, build the site into dist/, make the search index
npm run preview   # look at the built site: http://localhost:4321
```

## Put it on the internet

[docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) explains every step for someone who has not done it before. The live copy is published by Cloudflare as a Worker with static files: every push to `main` is built with `npm run build` and published with `npx wrangler deploy`.

## Change something

| To change | Edit |
| --- | --- |
| An article | `content/en/<kind>/<name>.md` |
| A source | `data/sources.yaml` |
| A picture or its caption | `data/images.yaml`, then `npm run images` |
| The front page | `data/home.yaml` |
| What the atlas draws | `data/atlas/` |
| Words on buttons and labels | `src/i18n/en.ts` |
| The address or name of the site | `site.config.mjs` |
| How Cloudflare Workers serves the files | `wrangler.jsonc` (Cloudflare Pages does not need it) |

`npm run build` refuses to finish if an article names a missing source, picture or entry, so a mistake does not reach readers.

## Check it

```bash
npm test              # rules for content, dates, relationships and the atlas
npm run check:types   # TypeScript
npm run test:e2e      # the built site in a real browser (run a build first)
npm run test:e2e -- --all   # the same, and every page of the site
```

## Documents

| | |
| --- | --- |
| [PROJECT_STATUS](docs/PROJECT_STATUS.md) | Where the work stands, and what to do next |
| [PROJECT_MASTER_PLAN](docs/PROJECT_MASTER_PLAN.md) | Aims, scope and phases |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | How the code is arranged, and why |
| [CONTENT_SCHEMA](docs/CONTENT_SCHEMA.md) | How to write an entry, field by field |
| [HISTORICAL_RESEARCH_STANDARDS](docs/HISTORICAL_RESEARCH_STANDARDS.md) | Rules for evidence, wording and disputes |
| [SOURCES_AND_BIBLIOGRAPHY](docs/SOURCES_AND_BIBLIOGRAPHY.md) | Every source, and how it was confirmed |
| [ASSET_ATTRIBUTION](docs/ASSET_ATTRIBUTION.md) | Every picture, its maker and its licence |
| [MAP_DATA_METHODOLOGY](docs/MAP_DATA_METHODOLOGY.md) | Where the maps come from, and their limits |
| [DESIGN_SYSTEM](docs/DESIGN_SYSTEM.md) | Colour, type and layout |
| [CONTENT_INDEX](docs/CONTENT_INDEX.md) | Every entry by section |
| [CONTENT_BACKLOG](docs/CONTENT_BACKLOG.md) | What is missing, in order of importance |
| [DEPLOYMENT_GUIDE](docs/DEPLOYMENT_GUIDE.md) | GitHub and Cloudflare, step by step |
| [TESTING_REPORT](docs/TESTING_REPORT.md) | What was tested, and the results |
| [CHANGELOG](docs/CHANGELOG.md) | What changed, and corrections |

## Licences

Every picture keeps its own licence; see [ASSET_ATTRIBUTION](docs/ASSET_ATTRIBUTION.md). Of the 531 pictures, 311 are free of conditions (public domain or CC0). The other 220 ask you to name the photographer, and 181 of those also ask you to share changes under the same licence. State outlines derive from Cliopatria (Bennett et al. 2025) under CC BY 4.0. Base geography is Natural Earth, in the public domain. The fonts are under the SIL Open Font License, and the libraries under permissive open-source licences.

No licence has been chosen yet for the text and code of this site. Until its owner chooses one, the usual copyright applies to them.
