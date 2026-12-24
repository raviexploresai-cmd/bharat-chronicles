# Architecture

## In one paragraph

Text files go in, a folder of web pages comes out. [Astro](https://astro.build) reads the entries, sources and pictures, checks them, and writes one HTML page for each. Every article can be read without JavaScript. Pages that need more, such as the atlas, load a small program for that page alone. All data comes from the same address as the page, so the site works as long as its files are served, whoever serves them.

```
content/  data/  ──►  src/lib (parse, check, relate)  ──►  src/pages (templates)  ──►  dist/
                                                                                     │
public/ (pictures, map data, icons) ─────────────── copied as they are ──────────────┤
                                                                                     ▼
                                                                    scripts/postbuild: search index
```

## Parts

| Part | Version | Why this one | Licence |
| --- | --- | --- | --- |
| Astro | 7.5.3 | Static pages first, programs only where asked for | MIT |
| TypeScript, Zod | 5.9, 4.6 | Mistakes in code and content stop the build | Apache 2.0, MIT |
| React | 19.3 | Atlas and web of connections only | MIT |
| d3-zoom, d3-selection, d3-scale | | Moving and zooming the map | ISC |
| three.js | 0.188 | Relief model only, fetched when that page is opened | MIT |
| markdown-it, yaml | | Reading the text files | MIT, ISC |
| Pagefind | 1.6 | Search inside the browser, with an index in small pieces | MIT |
| Eczar, Tiro Devanagari Sanskrit, Anek Latin, Noto Sans Brahmi | | Served from this site | SIL OFL 1.1 |
| Vitest, Playwright, axe-core | | Tests, not part of the site | MIT, Apache 2.0, MPL 2.0 |

Next.js with static export was considered. It would have sent React to every page of an encyclopaedia that is mostly text. MapLibre and Leaflet expect tiles in the Web Mercator projection, and no free tile service promises to last. The atlas draws its own vector map instead.

## Folders

| Folder | Holds |
| --- | --- |
| `content/`, `data/` | Everything readers see. See [CONTENT_SCHEMA](CONTENT_SCHEMA.md). |
| `src/lib/` | The engine. `schema.ts` holds the rules, `parse.ts` builds the library of entries and relationships, `library.ts` serves it to pages, `markdown.ts` turns text into HTML, `dates.ts` writes years, `projection.ts` places points on maps. One file per tool: `atlas.ts`, `timeline.ts`, `graph.ts`, `families.ts`, `compare.ts`, `road.ts`, `discover.ts`, `land.ts`. |
| `src/pages/[...lang]/` | One template per sort of page. `[section]/` makes all entry pages and section lists. `data/*.json.ts` make the data files that the tools fetch. |
| `src/components/`, `src/layouts/` | Header, footer, parts of an article, the frame of every page |
| `src/islands/` | React: `Atlas.tsx`, `Graph.tsx`, `Picker.tsx` |
| `src/scripts/` | Small plain programs: menus, picture viewer, filters, timeline, activities, relief model |
| `src/styles/` | CSS. `tokens.css` holds colours, type and spacing; one more file per sort of page |
| `public/` | Pictures as WebP, atlas data, icons, `_headers`, `_redirects` |
| `scripts/` | `validate.mjs`, `images.mjs`, `docs.mjs`, `postbuild.mjs` |
| `tools/map/` | Python programs that made the atlas data. Not needed to build the site. |
| `tests/` | See [TESTING_REPORT](TESTING_REPORT.md) |

## What a build does

1. `scripts/validate.mjs` reads every entry and reports missing sources, pictures, links, impossible dates and unknown types. One problem stops the build.
2. `astro build` writes the pages. It takes about 10 seconds on a 4-core machine.
3. `scripts/postbuild.mjs` makes the search index and checks the limits of the free hosting plan (20,000 files, 25 MiB each).

## Decisions worth knowing

- **Relationships are written once.** An entry says `built: [taj-mahal]`. The other page shows "Built or commissioned by". `parse.ts` makes the second end.
- **Addresses.** Everything lives under a folder with a slash at the end, `/people/ashoka/`. Old or likely wrong addresses are redirected in `public/_redirects`.
- **The state of a tool is in its address**, so any view can be shared: `/atlas/?year=1690&state=mughal-empire`, `/compare/?a=cholas&b=maurya-empire`, `/connections/?from=mehrgarh&to=gandhi`, `/timeline/?year=1650`.
- **Languages.** Every template receives a `locale`. English has no prefix. [CONTENT_SCHEMA](CONTENT_SCHEMA.md#another-language) says what is ready and what is not.
- **No settings outside the files.** There are no environment variables and no secrets. The public address is in `site.config.mjs`.
- **Security.** `public/_headers` allows scripts, styles, pictures and connections from this site only.
- **Privacy.** No cookies, no analytics, no outside requests. The choice of light or dark page is kept in the browser.

## Files that programs write

`data/assets.json`, `docs/ASSET_ATTRIBUTION.md` and `public/assets/` come from `npm run images`. `docs/SOURCES_AND_BIBLIOGRAPHY.md` and `docs/CONTENT_INDEX.md` come from `npm run docs`. `public/atlas/*.json`, `base.svg` and the relief pictures come from `tools/map/`. Change their sources, not these files.

After a change to the outlines, `node tools/map/pigments.mjs` chooses the colours of the states again and writes `data/atlas/pigments.json`. Run it as well after adding a map to an article, so that the states in its key can be told apart.
