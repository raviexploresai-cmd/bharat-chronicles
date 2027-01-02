# Project status

*Last updated 2 January 2027.*

## Where it stands

The first edition is built and tested. It has every section and tool in the plan, 972 articles, 1,199 licensed pictures and a tested production build. It is live at <https://bharat-chronicles.bharat-equity-intelligence.workers.dev>.

| | |
| --- | --- |
| Website | Built. `npm run build` writes it to `dist/` |
| Tests | All pass. See [TESTING_REPORT](TESTING_REPORT.md) |
| GitHub | [raviexploresai-cmd/bharat-chronicles](https://github.com/raviexploresai-cmd/bharat-chronicles), branch `main`, public |
| Cloudflare | Published as a Worker with static files, on the free plan. Every push to `main` is built and published by itself. `wrangler.jsonc` holds the settings |
| Live address | <https://bharat-chronicles.bharat-equity-intelligence.workers.dev> |

## Next task

Go on with the gaps in coverage listed in section 3 of [CONTENT_BACKLOG](CONTENT_BACKLOG.md). The next one is the earliest ages: sites, tools, burials, animals and plants, and rock art of the Stone Age, the first farmers, the Indus age and the Vedic centuries. Done so far: the main subjects (24 December 2026), 34 women, artisans, Dalit and Adivasi leaders (25 December), the thin regions, everyday life and work (both 26 December), religion as people lived it, singers, dancers, craftspeople and people from Bangladesh and Sri Lanka (both 28 December), work and migration (30 December), film, theatre, sport and the press (31 December), the hill and border peoples, a second round on religion, and a second round on everyday life (all 2 January 2027).

## Continue the work

```bash
npm ci                      # libraries, once
npm run dev                 # edit and watch: http://localhost:4321
npm run check:data          # after changing content
npm run docs                # after adding entries or sources
npm run build && npm test   # before publishing
npm run test:e2e -- --all   # before a larger release
```

Read first: [CONTENT_SCHEMA](CONTENT_SCHEMA.md) to write, [HISTORICAL_RESEARCH_STANDARDS](HISTORICAL_RESEARCH_STANDARDS.md) to write well, [ARCHITECTURE](ARCHITECTURE.md) to change code.

## Unfinished and known limits

- **No specialist has reviewed the text.** It was drafted by an AI system. The site says so.
- **Most articles are short**, 100 to 300 words. The 55 on the regions have 180 to 530, the 26 on everyday life and work 370 to 800, the 37 on lived religion 180 to 570, the 42 on artists, craftspeople, Bangladesh and Sri Lanka 260 to 490, the 41 on work and migration 200 to 520, the 45 on film, theatre, sport and the press 180 to 440, the 40 on hill and border peoples 190 to 420, the 44 of the second round on religion 170 to 370, and the 49 of the second round on everyday life 230 to 370. The 13 ages have about 950 to 1,300 words each, ten large subjects have 1,150 to 1,450, ten biographies 1,080 to 1,480, and three events 1,060 to 1,470.
- **Citations have no page numbers.**
- **Only English.** The structure for other languages exists. Some templates still hold English sentences.
- **Balance of the pictures.** Most museum objects come from two American museums that share their data openly.
- **3D.** The relief model is the only 3D experience. There are no 3D scans of objects. It needs a graphics chip to run smoothly; without one, or with data saving on, the page shows a flat relief.
- **Maps** are estimates. [MAP_DATA_METHODOLOGY](MAP_DATA_METHODOLOGY.md) lists their weaknesses.
- **The originals of the pictures** are not in the repository. The WebP files made from them are. Replacing a picture needs the original again, from the source page in its record.
- **Licence for text and code:** not chosen. The owner has to decide.
- **Tested in Chrome only.** The code avoids features that Firefox and Safari lack, but nobody has opened the site in them yet.
