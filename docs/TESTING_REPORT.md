# Testing report

*Run on 24 December 2026 against the production build in `dist/`, served locally with the headers, redirects and error page that Cloudflare uses, and run again the same day after the 13 ages, then ten large subjects, then ten biographies, and then three events, had been extended, on 25 December after 35 articles had been added, that night again after 55 more, on 26 December after 26 on everyday life and work, later that day after 37 on lived religion, on 28 December after 42 on artists, craftspeople and people from Bangladesh and Sri Lanka, on 30 December after 41 on work and migration, on 31 December after 45 on film, theatre, sport and the press, and on 2 January 2027 after 40 on hill and border peoples again after 44 on religion, and again after 49 on everyday life. The figures are those of the last run. The section "The live site" gives the results online.*

## Summary

| Test | Result |
| --- | --- |
| Data check (`npm run check:data`) | 972 entries, 5,330 relationships, 1,819 sources, 1,199 pictures: no problems |
| Unit tests (`npm test`) | 48 of 48 passed |
| TypeScript (`npm run check:types`) | 96 files, 0 errors, 0 warnings |
| Production build (`npm run build`) | Succeeds: 1,012 pages, 6,350 files, 350.3 MB, largest file 1.9 MB |
| Browser tests (`npm run test:e2e -- --all`) | 35 of 35 passed |

## What the unit tests cover

Dates in order and without a year 0. Unique titles. Summaries of a sensible length. A source for every published entry. Coordinates inside the area covered. Entries inside the age they are filed under. Relationships that point to real entries, do not repeat and have an inverse. No entry without a relationship. Free licences only, each picture with a source page and a description. Plausible ISBNs. The wording of years. People whose birth is unknown, sorted by their death. Titles that fit into the sentence they stand in, words for a link inside a table, and rows that say what they are about. Main facts that keep to one fact each. Atlas outlines with sound years, shapes and colours, an article for every state that is drawn, and capitals inside their states. Ceylon, and Burma from 1937, outside British India; Goa, Kashmir, Hyderabad, Mysore and Awadh on the map without a break. The names in the key of a map inside an article. The data behind the comparison, families, road to 1947, activities, relief model and web of connections.

## What the browser tests cover

| Area | Checked | Result |
| --- | --- | --- |
| Every built page, read as text | 1,012 pages, 111,754 links and their anchors, 7,604 pictures and their sizes and descriptions, doubled words, leftover marks of the text format, one main heading each, unique titles and descriptions, canonical address, structured data, sitemap | No problems |
| Every page, in the browser | 1,011 pages at 390 px: console errors, script errors, pages wider than the window | None |
| Sample of 41 pages | At 390, 820 and 1440 px, light and dark: errors, failed or outside requests, broken pictures, text running off the edge | None |
| Accessibility, axe-core, WCAG 2.2 A and AA | The same 41 pages, all 13 ages, the ten extended subjects, the ten extended biographies, the three extended events, the 35 articles of 25 December, the 60 of the next night, the 26 on everyday life and work, the 37 on lived religion, the 42 of 28 December, the 41 of 30 December, the 45 of 31 December, the 40, the 44 and the 49 of 2 January with the 148 older articles that lead to them, 1280 px light and 390 px dark | No violations |
| Blank strips beside pictures | The 265 pages with pictures in the text, at 390, 700, 1024, 1280 and 1440 px | One of 83 pixels, in the article on Shivaji at 1440 px. No other above 80 |
| Navigation | Phone menu, Escape, skip link, focus ring, theme remembered, 404 page, redirects | Pass |
| Search | Finds, filters, opens, and says when nothing matches | Pass |
| Filters | Objects 88 → 16 by material, places 121 → 1 by faith, people 273 → 7 by age; text filter; clear; address keeps the filter | Pass |
| Articles | Notes lead to sources, map, related entries, picture viewer with zoom, caption and return of focus | Pass |
| Atlas | Keyboard on the slider, opening a state from its address, layers, phone layout | Pass |
| Relief model | Draws, shows labels, turns to the view being read | Pass |
| Timeline | 273 main events, 901 entries at full detail, a mark opens its entry | Pass |
| Connections, comparison, family charts, road to 1947 | List and network, path between two entries, swap, card and line of descent, tracks | Pass |
| Six activities | Played to the end or to a right and a wrong answer | Pass |
| Without JavaScript | Nine pages, tools included, still give readable text | Pass |
| Security headers | Present | Pass |

## Speed

Lighthouse 13.9.1, Chrome 159, one run per page, on the build machine. "Phone" is Lighthouse's simulated mid-range phone on slow 4G. Results on the live site will differ a little.

| Page | Device | Performance | Accessibility | Best practices | SEO | Largest paint | Blocking | Layout shift |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Front page | Phone | 100 | 100 | 100 | 100 | 1.2 s | 0 ms | 0 |
| Article (Ashoka) | Phone | 95 | 100 | 100 | 100 | 2.6 s | 0 ms | 0.088 |
| Atlas | Phone | 91 | 100 | 100 | 100 | 3.5 s | 0 ms | 0 |
| Age (Mughal) | Phone | 99 | 100 | 100 | 100 | 2.3 s | 0 ms | 0 |
| Objects | Phone | 98 | 100 | 100 | 100 | 2.4 s | 0 ms | 0 |
| Timeline | Phone | 100 | 100 | 100 | 100 | 1.1 s | 0 ms | 0.038 |
| Front page | Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 ms | 0 |
| Article (Ashoka) | Desktop | 100 | 100 | 100 | 100 | 0.6 s | 0 ms | 0.001 |
| Atlas | Desktop | 99 | 100 | 100 | 100 | 1.0 s | 0 ms | 0.001 |

**The relief model scored 70 for performance on the phone setting.** The machine has no graphics chip, so the processor drew every frame, which blocks the page for seconds. A phone or computer with a graphics chip will do better, but that has not been measured.

## The live site

Tested on 24 December 2026 at <https://bharat-chronicles.bharat-equity-intelligence.workers.dev>, after the address was set.

- 1,122 files were fetched and compared with the local build: all 597 pages, the atlas data, the programs and styles, and the small size of every picture. All were identical.
- 31 of 31 browser checks passed: the 28 checks of navigation and tools, and the 41 sample pages at 390, 820 and 1440 px. The accessibility and every-page checks were not repeated, because the files are the same.
- The redirects, the "not found" page and the security headers work as intended.
- After the 13 ages were extended the same day: 314 files were compared again, among them every age, person, place and state, and all were identical. 12 of 12 browser checks passed, and all 13 ages opened at 390 and 1440 px without an error, a missing picture or text off the edge.
- After the ten large subjects were extended the same day: 338 files were compared, and all were identical. 12 of 12 browser checks passed, and the ten pages opened at 390 and 1440 px without an error, a missing picture or text off the edge. A first round, begun seconds after the build had finished, still met a mixture of old and new files. Half a minute later it did not.
- After the ten biographies were extended the same day: 756 files were compared, among them every page of the site and the new pictures, and all were identical. 12 of 12 browser checks passed, and the ten pages opened at 390 and 1440 px without an error, a missing picture or text off the edge.
- After the three events were extended and the atlas was corrected the same day: 674 files were compared, among them every page, the atlas data, the programs and the new pictures, and all were identical. 14 of 14 browser checks passed, this time with the atlas, and the three pages opened at 390 and 1440 px without an error, a missing picture or text off the edge.
- On 25 December 2026, after 35 articles had been added: 817 files were compared, among them every page, the programs, the atlas data and the new pictures, and all were identical. 14 of 14 browser checks passed. The 35 new pages and four older ones opened at 390 and 1440 px without an error, a missing picture or text off the edge.
- On 26 December 2026 (Indian time), after 55 more: 1,138 files were compared, among them every page, the programs, the atlas data and the new pictures, and all were identical. 14 of 14 browser checks passed. The 60 regional articles and four older ones opened at 390 and 1440 px without an error, a missing picture or text off the edge.
- On 26 December 2026, after 26 more on everyday life and work: 933 files were compared, among them every page, the programs, the atlas data and the new pictures, and all were identical. 14 of 14 browser checks passed. The 26 new articles and four older ones opened at 390 and 1440 px without an error, a missing picture or text off the edge.
- On 28 December 2026 (Indian time), after 37 more on lived religion: 1,062 files were compared, among them every page, the programs, the atlas data and the new pictures. Half a minute after publication 48 pages still came in their old form. A minute later all 1,062 were identical. 14 of 14 browser checks passed. The 37 new articles and four older ones opened at 390 and 1440 px without an error, a missing picture or text off the edge.
- Later on 28 December 2026, after 42 more on artists, craftspeople and people from Bangladesh and Sri Lanka: 1,079 files were compared and all were identical. 14 of 14 browser checks passed. The 42 new articles and four older ones opened at 390 and 1440 px without an error, a missing picture or text off the edge.
- On 30 December 2026, after 41 more on work and migration: 1,049 files were compared and all were identical. 14 of 14 browser checks passed. The 41 new articles and four older ones opened at 390 and 1440 px without an error, a missing picture or text off the edge. Lighthouse gave the article on servants 92 points on a phone, because the text moved when the fonts arrived (layout shift 0.178). The stand-in font was corrected the same day, and the same article then had 100 points and no shift. After that second publication 910 files were compared: 4 pages still came in their old form at first, and one of the 14 browser checks met an old page without its style sheet. A minute later all 910 were identical and 14 of 14 checks passed.
- On 31 December 2026, after 45 more on film, theatre, sport and the press: 1,145 files were compared and all were identical. 14 of 14 browser checks passed. The 45 new articles and four older ones opened at 390 and 1440 px without an error, a missing picture or text off the edge. Lighthouse gave three of the new articles 100 points in every category on a phone.
- On 2 January 2027, after 40 more on hill and border peoples: 1,228 files were compared and all were identical. 14 of 14 browser checks passed. The 40 new articles and four older ones opened at 390 and 1440 px without an error, a missing picture or text off the edge. Lighthouse gave three of the new articles 100 points in every category on a phone.
- Later on 2 January 2027, after 44 more on religion: 1,253 files were compared and all were identical. 14 of 14 browser checks passed. The 44 new articles and four older ones opened at 390 and 1440 px without an error, a missing picture or text off the edge. Lighthouse gave three of the new articles 100 points in every category on a phone.
- On the evening of 2 January 2027 (Indian time), after 49 more on everyday life: 1,399 files were compared and all were identical. 14 of 14 browser checks passed. The 49 new articles and four older ones opened at 390 and 1440 px without an error, a missing picture or text off the edge. Lighthouse gave three of the new articles 100 points in every category on a phone.

| Page, on Lighthouse's simulated phone | Performance | Accessibility | Best practices | SEO | Largest paint |
| --- | ---: | ---: | ---: | ---: | ---: |
| Front page | 96 | 100 | 100 | 100 | 1.2 s |
| Article (Ashoka) | 98 | 100 | 100 | 100 | 1.6 s |
| Atlas | 96 | 100 | 100 | 100 | 2.8 s |
| Objects | 100 | 100 | 100 | 100 | 1.7 s |
| Age (Raj and Freedom), after the extension | 99 | 100 | 100 | 100 | 1.1 s |
| Age (Stone Age), after the extension | 99 | 100 | 100 | 100 | 2.0 s |
| State (Mughal Empire), after the extension | 100 | 100 | 100 | 100 | 1.1 s |
| Culture (Indus civilisation), after the extension | 100 | 100 | 100 | 100 | 1.1 s |
| Person (Ashoka), after the extension | 99 | 100 | 100 | 100 | 1.7 s |
| Person (Gandhi), after the extension | 100 | 100 | 100 | 100 | 1.6 s |
| Person (Tagore), after the extension | 100 | 100 | 100 | 100 | 1.3 s |
| Event (Revolt of 1857), after the extension | 100 | 100 | 100 | 100 | 1.4 s |
| Event (Bengal famine of 1943), after the extension | 99 | 100 | 100 | 100 | 1.9 s |
| Event (Partition), after the extension | 100 | 100 | 100 | 100 | 1.7 s |
| Person (Mansur), added 25 December | 100 | 100 | 100 | 100 | 1.6 s |
| Person (Gaidinliu), added 25 December | 100 | 100 | 100 | 100 | 1.4 s |
| Everyday life (Adivasi Peoples), added 25 December | 100 | 100 | 100 | 100 | 1.6 s |
| People, the list of 144 | 100 | 100 | 100 | 100 | 1.1 s |
| State (Manipur), added 26 December | 100 | 100 | 100 | 100 | 0.9 s |
| Region (Goa), added 26 December | 100 | 100 | 100 | 100 | 1.5 s |
| Person (Arniko), added 26 December | 100 | 100 | 100 | 100 | 1.6 s |
| Atlas, with 1,379 outlines | 96 | 100 | 100 | 100 | 2.8 s |
| Everyday life (Houses), added 26 December | 100 | 100 | 100 | 100 | 1.4 s |
| Work (Cotton mills), added 26 December | 100 | 100 | 100 | 100 | 1.4 s |
| Event (The plague), added 26 December | 100 | 100 | 100 | 100 | 1.8 s |
| Person (Dean Mahomed), added 26 December | 94 | 100 | 100 | 100 | 3.1 s |
| Everyday life (Pilgrimage), added 28 December | 100 | 100 | 100 | 100 | 1.9 s |
| Person (Guru Arjan), added 28 December | 97 | 100 | 100 | 100 | 1.9 s |
| Place (Varanasi), added 28 December | 99 | 100 | 100 | 100 | 2.0 s |
| Religion (Village Gods), added 28 December | 100 | 100 | 100 | 100 | 1.4 s |
| Person (Kazi Nazrul Islam), added 28 December | 100 | 100 | 100 | 100 | 1.1 s |
| Person (Balasaraswati), added 28 December | 100 | 100 | 100 | 100 | 1.6 s |
| Everyday life (The Veddas), added 28 December | 100 | 100 | 100 | 100 | 1.7 s |
| Art (Kalighat Painting), added 28 December | 99 | 100 | 100 | 100 | 2.0 s |
| Trade (Jute), added 30 December | 100 | 100 | 100 | 100 | 1.4 s |
| Everyday life (Indians in Burma), added 30 December | 100 | 100 | 100 | 100 | 1.4 s |
| Everyday life (Servants), added 30 December, after the repair of the stand-in font | 100 | 100 | 100 | 100 | 1.8 s |
| Person (Abdul Karim), added 30 December, after the repair | 100 | 100 | 100 | 100 | 1.2 s |
| Place (Kolar Gold Fields), added 30 December, after the repair | 99 | 100 | 100 | 100 | 2.2 s |
| Art (Cinema), added 31 December | 100 | 100 | 100 | 100 | 1.3 s |
| Person (Dhyan Chand), added 31 December | 100 | 100 | 100 | 100 | 1.3 s |
| Everyday life (Cricket), added 31 December | 100 | 100 | 100 | 100 | 1.3 s |
| Everyday life (the Nagas), added 2 January | 100 | 100 | 100 | 100 | 1.4 s |
| Region (the Chittagong hills), added 2 January | 100 | 100 | 100 | 100 | 1.6 s |
| Person (the sixth Dalai Lama), added 2 January | 100 | 100 | 100 | 100 | 1.7 s |
| Life (a Sufi shrine), new on 2 January | 100 | 100 | 100 | 100 | 1.2 s |
| Life (a Parsi household), new on 2 January | 100 | 100 | 100 | 100 | 1.7 s |
| Tradition (the Kabirpanth), new on 2 January | 100 | 100 | 100 | 100 | 1.4 s |

## Outside links

- All **347** Wikimedia Commons file pages of the first edition exist (asked of Commons' own interface). The others were there when their pictures were downloaded.
- A sample of **13** other links was opened and led to the right page: the Metropolitan Museum, the National Museum of Asian Art, UNESCO, legislation.gov.uk, nobelprize.org, accesstoinsight.org, franpritchett.com, constitutionofindia.net, indianculture.gov.in, the National Gallery of Australia, the Free Art License, AWS open data and one DOI.
- **Not opened again on this day:** the other 124 Metropolitan Museum and 47 UNESCO pages, most DOIs (the service limited requests), and the Gokhale Institute's page, which shows a check for robots. Their records were confirmed when they were added.

## Looked at by eye

The front page, atlas, relief model, timeline, connections, comparison, families, road to 1947, all six activities, search, lists, and examples of every kind of article, on a wide screen and a phone, light and dark. The 35 articles of 25 December were looked at one by one, wide and light, narrow and dark. The 60 regional articles after them were looked at one by one on a wide screen, and one in four on a phone in the dark. The 26 on everyday life and work, the 37 on lived religion, the 42 of 28 December, the 41 of 30 December, the 45 of 31 December and the 133 of 2 January (one in five on a phone in the dark) were looked at in the same way. All 1,199 pictures were compared with their descriptions. 26 descriptions of the first 482 were wrong, 8 of the next 23, and 2 of the next 16. They were rewritten. The last 668 were described from the pictures themselves. One of these was wrong: it counted eight Gurkhas where there are seven.

## Not tested

- Firefox and Safari. Only Chrome was available.
- Real phones and tablets. Their sizes were simulated.
- Screen readers. The automatic checks and the keyboard were used instead.
- Whether each statement in the articles is right. See [HISTORICAL_RESEARCH_STANDARDS](HISTORICAL_RESEARCH_STANDARDS.md).

## Run the tests again

```bash
npm run check:data && npm test && npm run check:types
npm run build
npm run test:e2e -- --all            # everything, about three minutes
npm run test:e2e -- "--only=atlas"   # one part
npm run test:e2e -- --live=https://…  # the published site
```

The browser tests use Chrome at `/usr/bin/google-chrome`, the program named in the variable `CHROME`, or Playwright's own browser after `npx playwright install chromium`.
