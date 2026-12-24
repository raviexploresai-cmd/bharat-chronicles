/** Turns an entry's Markdown into HTML with links, numbered citations, figures and maps. */
import { fit, render } from './markdown.ts';
import { esc, figure } from './img.ts';
import { get, live } from './library.ts';
import type { Entry, Library } from './library.ts';
import type { Source } from './schema.ts';
import { locator } from './minimap.ts';
import { link } from './routes.ts';
import type { Locale } from './routes.ts';

export interface Reference { n: number; source: Source; at: string[]; uses: number }

export function renderEntry(lib: Library, e: Entry, locale: Locale) {
  const refs = new Map<string, Reference>();
  const cite = (id: string, at?: string) => {
    const r = refs.get(id) ?? refs.set(id, { n: refs.size + 1, source: lib.sources.get(id)!, at: [], uses: 0 }).get(id)!;
    r.uses += 1;
    if (at && !r.at.includes(at)) r.at.push(at);
    return r;
  };
  const anchor = (id: string, words: string | undefined, before: string) => {
    const t = get(lib, id);
    const text = esc(words ?? fit(t.title, before));
    return live(t) ? `<a class="k" href="${link(locale, t.path)}" data-k="${id}">${text}</a>` : text;
  };
  const citeHtml = (list: { id: string; at?: string }[]) => `<sup class="cite" data-pagefind-ignore>${list.map((c) => {
    const r = cite(c.id, c.at);
    return `<a href="#ref-${r.n}" aria-label="Source ${r.n}">${r.n}${c.at ? `<span class="cite-at">, ${esc(c.at)}</span>` : ''}</a>`;
  }).join('<span aria-hidden="true"> </span>')}</sup>`;

  const { html, headings } = render(e.body, {
    link: anchor,
    cite: citeHtml,
    figure: (id, layout) => figure(lib.assets.get(id)!, layout),
    map: (args) => locator(args, (id) => get(lib, id).title),
  });
  const claims = e.claims.map((c) => ({ ...c, cites: c.refs.length ? citeHtml(c.refs.map((r) => { const [id, ...at] = r.split(','); return { id, at: at.join(',').trim() || undefined }; })) : '' }));
  for (const r of e.refs) { const [id, ...at] = r.split(','); const x = cite(id, at.join(',').trim() || undefined); x.uses -= 1; }
  return { html, headings, claims, refs: [...refs.values()] };
}

/** A source as one readable line. */
export function sourceLine(s: Source): string {
  const italic = ['book', 'primary', 'report', 'data', 'reference'].includes(s.kind);
  const inner = s.title.replace(/“/g, '‘').replace(/”/g, '’');
  const title = italic ? `<cite>${esc(s.title)}</cite>` : `“${esc(inner)}”`;
  const url = s.url ?? (s.doi ? `https://doi.org/${s.doi}` : undefined);
  const parts = [
    s.by && `${esc(s.by)}`,
    url ? `<a href="${esc(url)}" rel="noopener">${title}</a>` : title,
    s.in && `<cite>${esc(s.in)}</cite>`,
    [s.pub, s.year].filter(Boolean).map((x) => esc(String(x))).join(', '),
  ].filter(Boolean);
  return `${parts.join('. ').replace(/\.\./g, '.')}.${s.isbn ? ` ISBN ${esc(s.isbn)}.` : ''}${s.note ? ` <span class="ref-note">${esc(s.note)}</span>` : ''}`;
}
