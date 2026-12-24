/** Full-text search over an index built with the site (Pagefind). Nothing is sent to another server. */
export {};
interface Hit { url: string; excerpt: string; meta: { title: string; image?: string; kind?: string; dates?: string } }
interface Found { results: { data: () => Promise<Hit> }[]; unfilteredResultCount: number; filters: Record<string, Record<string, number>>; totalFilters: Record<string, Record<string, number>> }
interface Pagefind { init: () => Promise<void>; options: (o: object) => Promise<void>; filters: () => Promise<object>; debouncedSearch: (q: string | null, o: { filters: Record<string, string> }, ms?: number) => Promise<Found | null> }

const form = document.querySelector<HTMLFormElement>('[data-search]')!, input = form.querySelector('input')!;
const hits = document.querySelector<HTMLElement>('[data-hits]')!, status = document.querySelector<HTMLElement>('[data-status]')!, start = document.querySelector<HTMLElement>('[data-start]')!;
const more = document.querySelector<HTMLButtonElement>('[data-morehits]')!, side = document.querySelector<HTMLElement>('[data-facets]')!;
const chosen: Record<string, string> = {};
let engine: Promise<Pagefind> | undefined, found: Found | undefined, shown = 0;

const load = () => (engine ??= (async () => {
  const path = '/pagefind/pagefind.js';
  const p: Pagefind = await import(/* @vite-ignore */ path);
  await p.options({ excerptLength: 28, ranking: { termFrequency: 0.8, termSimilarity: 1.2 } });
  await p.init();
  await p.filters();
  return p;
})());

async function page() {
  const next = await Promise.all(found!.results.slice(shown, shown + 12).map((r) => r.data()));
  shown += next.length;
  for (const h of next) {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = h.url;
    if (h.meta.image) a.append(Object.assign(document.createElement('img'), { src: h.meta.image, alt: '', loading: 'lazy' }));
    const div = document.createElement('div');
    div.append(Object.assign(document.createElement('strong'), { textContent: h.meta.title }), Object.assign(document.createElement('span'), { className: 'meta', textContent: [h.meta.kind, h.meta.dates].filter(Boolean).join(', ') }));
    const p = document.createElement('p');
    p.innerHTML = h.excerpt; // built by Pagefind from this site's own text; contains only <mark>
    div.append(p); a.append(div); li.append(a); hits.append(li);
  }
  more.hidden = shown >= found!.results.length;
}
function facets(f: Found) {
  side.innerHTML = '';
  for (const [name, values] of Object.entries(f.totalFilters ?? f.filters)) {
    const list = Object.entries(values).filter(([v, n]) => n > 0 || chosen[name] === v).sort((a, b) => b[1] - a[1]).slice(0, 14);
    if (!list.length) continue;
    const box = document.createElement('fieldset');
    box.append(Object.assign(document.createElement('legend'), { textContent: name }));
    for (const [v, n] of list) {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: `${v} (${n})` });
      b.setAttribute('aria-pressed', String(chosen[name] === v));
      b.addEventListener('click', () => { if (chosen[name] === v) delete chosen[name]; else chosen[name] = v; run(); });
      box.append(b);
    }
    side.append(box);
  }
}
async function run() {
  const q = input.value.trim();
  history.replaceState(null, '', q ? `?q=${encodeURIComponent(q)}` : location.pathname);
  start.hidden = !!q;
  if (!q) { hits.innerHTML = ''; side.innerHTML = ''; status.textContent = ''; more.hidden = true; return; }
  try {
    const r = await (await load()).debouncedSearch(q, { filters: chosen }, 160);
    if (!r) return;
    found = r; shown = 0; hits.innerHTML = '';
    status.textContent = r.results.length ? `${r.results.length} ${r.results.length === 1 ? 'result' : 'results'} for “${q}”` : `Nothing found for “${q}”. Try another spelling, or fewer words.`;
    facets(r);
    await page();
  } catch { status.textContent = 'The search index could not be loaded. It is made when the site is built, so it is missing in development mode.'; }
}
input.value = new URLSearchParams(location.search).get('q') ?? '';
input.addEventListener('focus', load, { once: true });
input.addEventListener('input', run);
form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
more.addEventListener('click', page);
if (input.value) run(); else if (matchMedia('(pointer: fine)').matches) input.focus();
