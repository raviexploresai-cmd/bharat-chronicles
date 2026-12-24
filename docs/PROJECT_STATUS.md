# Project status

*Last updated 24 December 2026.*

## Where it stands

The first edition is built and tested. It has every section and tool in the plan, 558 articles, 482 licensed pictures and a tested production build. It is **not yet live**: that needs a Cloudflare account, which only the owner can open.

| | |
| --- | --- |
| Website | Built. `npm run build` writes it to `dist/` |
| Tests | All pass. See [TESTING_REPORT](TESTING_REPORT.md) |
| GitHub | Saved in a local repository, with a full copy in `bharat-chronicles.bundle`. Not on GitHub yet |
| Cloudflare Pages | Not connected. [DEPLOYMENT_GUIDE](DEPLOYMENT_GUIDE.md), step 3 onwards |
| Live address | None yet |

## Next task

1. Create the empty repository `bharat-chronicles` on GitHub and push the project to it: [DEPLOYMENT_GUIDE](DEPLOYMENT_GUIDE.md), steps 1 and 2.
2. Connect it to Cloudflare Pages: steps 3 to 7. If the address is not `https://bharat-chronicles.pages.dev`, change it in `site.config.mjs`.
3. Then deepen the 13 ages, the first item under "Depth" in [CONTENT_BACKLOG](CONTENT_BACKLOG.md).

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
- **Articles are short**, 200 words on average.
- **Citations have no page numbers.**
- **Only English.** The structure for other languages exists. Some templates still hold English sentences.
- **Balance of the pictures.** Most museum objects come from two American museums that share their data openly.
- **3D.** The relief model is the only 3D experience. There are no 3D scans of objects. It needs a graphics chip to run smoothly; without one, or with data saving on, the page shows a flat relief.
- **Maps** are estimates. [MAP_DATA_METHODOLOGY](MAP_DATA_METHODOLOGY.md) lists their weaknesses.
- **The originals of the pictures** are not in the repository. The WebP files made from them are. Replacing a picture needs the original again, from the source page in its record.
- **Licence for text and code:** not chosen. The owner has to decide.
- **Tested in Chrome only.** The code avoids features that Firefox and Safari lack, but nobody has opened the site in them yet.
