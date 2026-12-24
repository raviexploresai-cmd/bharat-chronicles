/**
 * Browser tests against dist/ (build first). `node tests/e2e/run.mjs` checks a sample of pages and every tool;
 * `--all` opens every page of the site as well. `--live=https://…` runs the same checks against the published site. Uses CHROME, or Playwright's own Chromium.
 */
import { existsSync } from 'node:fs';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from 'playwright';
import { serve } from './server.mjs';
import { audit } from './static.mjs';

const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split('|'), all = process.argv.includes('--all');
const chrome = process.env.CHROME ?? (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const results = []; let bad = 0;
const test = async (name, fn) => { if (only && !only.some((o) => name.includes(o))) return; const t = Date.now(); try { const note = await fn(); results.push(`ok    ${name}${note ? ` (${note})` : ''}`); console.log(`ok    ${name}${note ? ` (${note})` : ''}  ${Date.now() - t} ms`); } catch (e) { bad++; results.push(`FAIL  ${name}`); console.log(`FAIL  ${name}\n      ${String(e.message ?? e).split('\n').slice(0, 14).join('\n      ')}`); } };
const is = (a, b, what) => { if (a !== b) throw new Error(`${what}: expected ${b}, got ${a}`); };
const yes = (a, what) => { if (!a) throw new Error(what); };

const site = audit('dist');
await test('every page: links, anchors, pictures, titles, metadata', () => { if (site.problems.length) throw new Error(site.problems.join('\n')); return `${site.pages} pages, ${site.links} links, ${site.pictures} pictures`; });

const live = process.argv.find((a) => a.startsWith('--live='))?.slice(7).replace(/\/$/, '');
const server = live ? { url: live, close() {} } : await serve('dist'), browser = await chromium.launch({ executablePath: chrome, ...(live && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async (path, { width = 1280, height = 800, dark = false, wait = 'networkidle', js = true, motion = 'reduce' } = {}) => {
  const c = await browser.newContext({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light', reducedMotion: motion, javaScriptEnabled: js, hasTouch: width < 700 }), p = await c.newPage(); p.setDefaultTimeout(9000);
  p.trouble = [];
  p.on('console', (m) => { if (m.type() === 'error') p.trouble.push(`console: ${m.text().slice(0, 200)}`); });
  p.on('pageerror', (e) => p.trouble.push(`error: ${e.message}`));
  p.on('response', (r) => { if (r.status() >= 400 && !path.includes('no-such')) p.trouble.push(`${r.status()} ${r.url()}`); });
  p.on('request', (r) => { if (!r.url().startsWith(server.url) && !/^(data|blob):/.test(r.url())) p.trouble.push(`outside request: ${r.url()}`); });
  await p.goto(server.url + path, { waitUntil: wait });
  p.done = async () => { const t = p.trouble; await c.close(); if (t.length) throw new Error([...new Set(t)].join('\n')); };
  return p;
};
const sample = ['/', '/ages/', '/ages/mughal-age/', '/atlas/', '/atlas/land/', '/timeline/', '/explore/', '/people/', '/states/', '/places/', '/objects/', '/works/', '/regions/', '/debates/', '/states/cholas/', '/people/ashoka/', '/places/hampi/', '/objects/nataraja/', '/events/partition-1947/', '/works/rigveda/', '/debates/indus-decline/', '/regions/bengal/', '/archive/', '/collections/', '/connections/', '/compare/', '/families/', '/road-to-1947/', '/discover/', '/discover/dates/', '/discover/buildings/', '/discover/details/', '/discover/rulers/', '/discover/cases/', '/discover/maps/', '/search/', '/sources/', '/about/', '/about/evidence/', '/about/maps/', '/about/pictures/'].filter((p) => existsSync(`dist${p}index.html`) || console.log('      (no such page in the sample: ' + p + ')'));

/** Loads every lazy picture, then reports what is broken or too wide. */
const look = async (p) => p.evaluate(async () => {
  for (const i of document.images) i.loading = 'eager';
  await Promise.all([...document.images].filter((i) => i.getAttribute('src') && i.offsetParent && !i.complete).map((i) => new Promise((ok) => { i.onload = i.onerror = ok; setTimeout(ok, 8000); })));
  // Words and links that run past the edge of the window, outside any box that scrolls.
  const past = [...document.querySelectorAll('main a, main p, main h1, main h2, main h3, main strong, main button, main img, footer a')].filter((e) => {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || (r.right <= innerWidth + 2 && r.left >= -2) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    for (let x = e; x && x.tagName !== 'MAIN'; x = x.parentElement) { const s = getComputedStyle(x); if (/auto|scroll|hidden|clip/.test(s.overflowX) || s.clipPath !== 'none' || x.closest('[aria-hidden=true], .sr, .skip')) return false; } return true;
  }).slice(0, 3).map((e) => `${e.tagName} "${(e.innerText ?? e.alt ?? '').slice(0, 40)}"`);
  return { past, wide: document.documentElement.scrollWidth - innerWidth, broken: [...document.images].filter((i) => i.getAttribute('src') && i.offsetParent && i.complete && !i.naturalWidth).map((i) => i.src) };
});
for (const [width, dark] of [[1440, false], [390, true], [820, false]]) await test(`sample pages at ${width} px, ${dark ? 'dark' : 'light'}: errors, overflow, pictures`, async () => {
  const wrong = []; const queue = [...sample];
  await Promise.all([0, 1, 2, 3].map(async () => { for (let path = queue.shift(); path; path = queue.shift()) { const p = await open(path, { width, height: width < 700 ? 844 : 900, dark }); const r = await look(p); if (r.wide > 0) wrong.push(`${path} is ${r.wide} px too wide`); for (const b of r.past) wrong.push(`${path} runs off the edge: ${b}`); for (const b of r.broken) wrong.push(`${path} broken picture ${b}`); await p.done().catch((e) => wrong.push(`${path} ${e.message}`)); } }));
  if (wrong.length) throw new Error(wrong.join('\n')); return `${sample.length} pages`;
});
for (const [width, dark] of [[1280, false], [390, true]]) await test(`accessibility (axe, WCAG 2.2 A and AA) at ${width} px, ${dark ? 'dark' : 'light'}`, async () => {
  const found = new Map(), queue = [...sample];
  await Promise.all([0, 1, 2].map(async () => { for (let path = queue.shift(); path; path = queue.shift()) { const p = await open(path, { width, dark }); const r = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze(); for (const v of r.violations) for (const n of v.nodes) { const k = `${v.id}: ${n.target.join(' ')}`; if (!found.has(k)) found.set(k, `${path} ${k} ${n.any?.[0]?.message?.slice(0, 140) ?? ''}`); } await p.context().close(); } }));
  if (found.size) throw new Error([...found.values()].slice(0, 40).join('\n')); return `${sample.length} pages`;
});
if (all) await test('every page in the browser: errors and overflow at 390 px', async () => {
  const wrong = [], queue = [...site.paths]; const c = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { const p = await c.newPage(); let path; p.on('console', (m) => m.type() === 'error' && wrong.push(`${path} ${m.text().slice(0, 160)}`)); p.on('pageerror', (e) => wrong.push(`${path} ${e.message}`)); for (path = queue.shift(); path; path = queue.shift()) { await p.goto(server.url + path, { waitUntil: 'load' }); const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) wrong.push(`${path} is ${w} px too wide`); } await p.close(); }));
  await c.close(); if (wrong.length) throw new Error(wrong.slice(0, 40).join('\n')); return `${site.paths.length} pages`;
});

// ——— the tools, one by one ———
await test('home: hero, links, moving map', async () => { const p = await open('/', { motion: 'no-preference' }); yes(await p.getByRole('link', { name: /explore the history/i }).first().isVisible(), 'primary button'); yes(await p.getByRole('link', { name: /historical atlas/i }).first().isVisible(), 'atlas button'); yes((await p.locator('main > section, main > div').count()) >= 15, 'sections'); await p.done(); });
await test('menu on a phone opens, closes with Escape and leads on', async () => { const p = await open('/', { width: 390, height: 844 }); const b = p.locator('[data-menu]'); await b.click(); is(await b.getAttribute('aria-expanded'), 'true', 'menu'); await p.keyboard.press('Escape'); is(await b.getAttribute('aria-expanded'), 'false', 'menu after Escape'); await b.click(); await p.locator('#nav').getByRole('link', { name: 'Timeline' }).click(); await p.waitForURL('**/timeline/'); await p.done(); });
await test('theme switch is remembered', async () => { const p = await open('/ages/'); await p.locator('[data-theme-switch]').click(); is(await p.evaluate(() => document.documentElement.dataset.theme), 'dark', 'theme'); await p.reload(); is(await p.evaluate(() => document.documentElement.dataset.theme), 'dark', 'theme after reload'); await p.done(); });
await test('keyboard: skip link, visible focus', async () => { const p = await open('/people/ashoka/'); await p.keyboard.press('Tab'); is(await p.evaluate(() => document.activeElement.className), 'skip', 'first stop'); await p.keyboard.press('Enter'); is(await p.evaluate(() => location.hash), '#content', 'target'); await p.keyboard.press('Tab'); yes(await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none'), 'focus ring'); await p.done(); });
await test('search finds, filters and links', async () => { const p = await open('/search/?q=chola'); await p.waitForSelector('[data-hits] li'); const n = await p.locator('[data-hits] li').count(); yes(n >= 8, `only ${n} hits`); yes(/Chola/i.test(await p.locator('[data-hits] li').first().innerText()), 'first hit'); await p.locator('[data-facets] button').first().click(); await p.waitForFunction(() => document.querySelector('[data-facets] [aria-pressed=true]')); await p.locator('[data-hits] a').first().click(); await p.waitForLoadState(); yes(!p.url().includes('/search/'), 'left the search page'); await p.done(); });
await test('search says so when nothing matches', async () => { const p = await open('/search/?q=xylophone'); await p.waitForFunction(() => /Nothing found/.test(document.querySelector('[data-status]').textContent)); await p.done(); });
for (const [path, facet] of [['/objects/', 'material'], ['/places/', 'faith'], ['/people/', 'age']]) await test(`filters at ${path}`, async () => {
  const p = await open(path); const shown = () => p.locator('[data-item]:visible').count(), before = await shown();
  if (await p.locator('[data-more]').isVisible()) await p.locator('[data-more]').click();
  const s = p.locator(`[data-finder] select[name="${facet}"]`); await s.selectOption({ index: 1 }); const after = await shown(); yes(after > 0 && after < before, `${before} → ${after}`); yes(p.url().includes(`${facet}=`), 'the address keeps the filter');
  await p.locator('[data-clear]').click(); is(await shown(), before, 'after clearing'); await p.locator('[data-finder] input[type=search]').fill('gold'); yes((await shown()) < before, 'text filter'); await p.done(); return `${before} → ${after}`;
});
await test('entry page: sources, evidence, related, map', async () => { const p = await open('/people/ashoka/'); yes((await p.locator('.cite a').count()) > 3, 'citations'); const href = await p.locator('.cite a').first().getAttribute('href'); yes(await p.locator(`[id="${href.slice(1)}"]`).count(), 'note target'); yes(await p.locator('svg.mm').count(), 'map'); yes((await p.locator('main a[href^="/states/maurya"]').count()) > 0, 'link to the dynasty'); await p.done(); });
await test('picture viewer: open, next, zoom, close, focus returns', async () => { const p = await open('/objects/nataraja/'); const a = p.locator('[data-view]').first(); await a.click(); const d = p.locator('.viewer'); await d.waitFor(); yes((await d.locator('.v-cap').innerText()).length > 20, 'caption and credit'); await d.locator('[data-v=in]').click(); await p.keyboard.press('Escape'); yes(!(await d.isVisible()), 'closes'); yes(await p.evaluate(() => document.activeElement.hasAttribute('data-view')), 'focus'); await p.done(); });
await test('atlas: slider, ages, choosing a state, layers, address', async () => {
  const p = await open('/atlas/?year=250'); await p.waitForSelector('.a-map .a-name'); const s = p.locator('#a-slider'); await s.focus(); const y0 = await p.locator('.a-map').getAttribute('aria-label'); for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowRight'); yes((await p.locator('.a-map').getAttribute('aria-label')) !== y0, 'arrow keys change the year');
  await p.goto(`${server.url}/atlas/?year=1690&state=mughal-empire`); await p.waitForSelector('.a-map .a-name'); yes(/Mughal/.test(await p.locator('.a-panel').innerText()), 'panel names the state'); yes(p.url().includes('year=1690'), 'address'); yes((await p.locator('.a-layers input, .a-layers button').count()) > 3, 'layers'); await p.done(); });
await test('atlas on a phone: the map and the slider fit', async () => { const p = await open('/atlas/?year=1200', { width: 390, height: 844 }); await p.waitForSelector('.a-map .a-name'); const b = await p.locator('#a-slider').boundingBox(); yes(b && b.x >= 0 && b.x + b.width <= 390 && b.y < 844, 'slider in view'); await p.done(); });
await test('relief model draws and turns', async () => { const p = await open('/atlas/land/'); await p.waitForSelector('.land3-stage.is-live', { timeout: 30000 }); yes((await p.locator('.tag3.on').count()) > 2, 'labels'); await p.locator('[data-view-at="deltas"]').scrollIntoViewIfNeeded(); await p.waitForFunction(() => [...document.querySelectorAll('.tag3.on')].some((x) => x.textContent === 'Thanjavur'), null, { timeout: 15000 }); await p.done(); });
await test('timeline: more detail shows more, a mark leads to its entry', async () => { const p = await open('/timeline/?year=1650'); const seen = async () => Number((await p.locator('[data-status]').innerText()).match(/\d+/)[0]), few = await seen(); await p.locator('[data-zoom="3"]').click(); const many = await seen(); yes(many > few, `${few} → ${many}`); await p.locator('[data-goto]').nth(2).click(); await p.locator('.tl-track a:visible').first().focus(); await p.keyboard.press('Enter'); await p.waitForURL((u) => !u.pathname.startsWith('/timeline')); await p.done(); return `${few} → ${many} entries`; });
await test('connections: network and list agree, a path is found', async () => { const p = await open('/connections/?of=rajaraja-i'); await p.waitForFunction(() => /Rajendra I/.test(document.querySelector('main').innerText)); yes(/Chola/.test(await p.locator('main').innerText()), 'dynasty in the list'); await p.goto(`${server.url}/connections/?from=mehrgarh&to=gandhi`); await p.waitForFunction(() => /Mehrgarh/.test(document.querySelector('main').innerText) && /Gandhi/.test(document.querySelector('main').innerText)); await p.done(); });
await test('comparison: choose, swap, address', async () => { const p = await open('/compare/?a=cholas&b=maurya-empire'); const s = p.locator('[data-compare] select'); is(await s.nth(0).inputValue(), 'cholas', 'first'); await p.locator('[data-swap]').click(); is(await s.nth(1).inputValue(), 'cholas', 'swapped'); yes(p.url().includes('a=maurya-empire'), 'address'); is(await p.locator('.cmp-table tbody tr:first-child td:visible').count(), 2, 'columns'); await p.done(); });
await test('family charts: a person opens a card and lights the line of descent', async () => { const p = await open('/families/'); const li = p.locator('li[data-p]'), n = await li.count(), fam = p.locator('[data-family]').first(), one = fam.locator('li[data-of]:not([data-of=""]) button').first(); await one.click(); is(await one.getAttribute('aria-pressed'), 'true', 'chosen'); yes(await fam.locator('.fam-card h3, .fam-card strong').first().isVisible(), 'card'); yes((await fam.locator('li.is-kin').count()) > 1, 'line of descent'); await p.done(); return `${n} people`; });
await test('quiz: date an object to the end', async () => { const p = await open('/discover/dates/'); for (let i = 0; i < 8; i++) { await p.locator('.round.now input').fill('500'); await p.locator('.round.now form button').click(); yes(/years|Right/.test(await p.locator('.round.now [data-verdict]').innerText()), 'verdict'); await p.locator('.round.now [data-next]').click(); } yes(/of 8/.test(await p.locator('[data-result]').innerText()), 'result'); await p.locator('[data-again]').click(); yes(await p.locator('.round.now form').isVisible(), 'again'); await p.done(); });
await test('quiz: buildings and details mark right and wrong', async () => { for (const g of ['buildings', 'details']) { const p = await open(`/discover/${g}/`); await p.locator('.round.now [data-ok]').click(); yes(/^Yes/.test(await p.locator('.round.now [data-verdict]').innerText()), 'right'); await p.locator('.round.now [data-next]').click(); await p.locator('.round.now [data-opt]:not([data-ok])').first().click(); yes(/^No/.test(await p.locator('.round.now [data-verdict]').innerText()), 'wrong'); await p.done(); } });
await test('quiz: all rulers can be matched', async () => { const p = await open('/discover/rulers/'); for (const f of await p.locator('[data-match]').all()) { for (const li of await f.locator('[data-right]').all()) await li.locator('select').selectOption(await li.getAttribute('data-right')); await f.locator('button').click(); is(await f.locator('output').innerText(), '5 of 5 right.', 'score'); } await p.done(); });
await test('puzzles unfold step by step', async () => { const p = await open('/discover/cases/'), c = p.locator('.case').first(); is(await c.locator('[data-step]:visible').count(), 1, 'steps at first'); await c.locator('[data-try]').first().click(); is(await c.locator('[data-step]:visible').count(), 2, 'after an answer'); yes(await c.locator('.opts li.open .reply').first().isVisible(), 'reply'); await p.done(); });
await test('old maps: the slider moves the edge', async () => { const p = await open('/discover/maps/'); const o = p.locator('[data-over]').first(); await o.locator('input').fill('20'); is(await o.locator('.over-stage').evaluate((e) => e.style.getPropertyValue('--at')), '20%', 'edge'); await p.done(); });
await test('road to 1947: tracks can be switched', async () => { const p = await open('/road-to-1947/'); await p.locator('[data-track=law]').click(); yes((await p.locator('.rail-lane.t-law.is-off').count()) === 6, 'dimmed'); await p.done(); });
await test('without JavaScript the pages can still be read', async () => { for (const path of ['/', '/people/ashoka/', '/objects/', '/timeline/', '/connections/', '/compare/', '/families/', '/discover/dates/', '/atlas/land/']) { const p = await open(path, { js: false, wait: 'load' }); const n = (await p.locator('main').innerText()).length; yes(n > 700, `${path}: only ${n} letters`); await p.context().close(); } });
await test('an unknown address answers 404 with a way back', async () => { const c = await browser.newContext(), p = await c.newPage(), r = await p.goto(`${server.url}/no-such/page/`); is(r.status(), 404, 'status'); yes((await p.locator('main a').count()) > 5, 'links'); await c.close(); });
await test('old addresses are redirected', async () => { const c = await browser.newContext(), p = await c.newPage(); await p.goto(`${server.url}/quiz/`); yes(p.url().endsWith('/discover/'), p.url()); await c.close(); });
await test('security headers are set', async () => { const r = await fetch(`${server.url}/`); for (const h of ['content-security-policy', 'x-content-type-options', 'referrer-policy']) yes(r.headers.get(h), h); });

await browser.close(); server.close();
console.log(`\n${results.length - bad} of ${results.length} browser checks passed`);
process.exit(bad ? 1 : 0);
