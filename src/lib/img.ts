import type { Asset } from './schema.ts';

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const imageUrl = (a: Asset, w?: number) => `/assets/${a.folder}/${a.id}-${w ? (a.sizes.find((s) => s >= w) ?? a.sizes.at(-1)) : a.sizes.at(-1)}.webp`;
export const thumbUrl = (a: Asset) => `/assets/${a.folder}/${a.id}-thumb.webp`;
export const srcset = (a: Asset) => a.sizes.map((w) => `/assets/${a.folder}/${a.id}-${w}.webp ${w}w`).join(', ');

export interface ImgOptions { sizes: string; eager?: boolean; className?: string; alt?: string; focus?: string }
/** One responsive <img>. The background tone fills its box until the file arrives. */
export function img(a: Asset, o: ImgOptions): string {
  const style = [`--tone:${a.tone}`, (o.focus ?? a.focus) && `object-position:${o.focus ?? a.focus}`].filter(Boolean).join(';');
  return `<img src="${imageUrl(a, 960)}" srcset="${srcset(a)}" sizes="${o.sizes}" width="${a.w}" height="${a.h}" alt="${esc(o.alt ?? a.alt)}" ${o.eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${o.className ? ` class="${o.className}"` : ''} style="${style}">`;
}

/** "Bernard Gagnon, 17 January 2006 · CC BY-SA 3.0" */
export function creditLine(a: Asset): string {
  const who = a.collection && a.verification === 'museum-record' ? [a.collection, a.accession].filter(Boolean).join(', ') : [a.creator === 'Unknown' ? '' : a.creator, a.collection].filter(Boolean).join('; ');
  return `<span data-pagefind-ignore>${who ? `${esc(who)} · ` : ''}<a href="${a.licenceUrl}" rel="license noopener">${esc(a.licence)}</a> · <a href="${esc(a.source)}" rel="noopener">source</a></span>`;
}

/** A figure that opens in the viewer. Shared by Markdown articles and page templates. */
export function figure(a: Asset, layout = 'wide', opts: { sizes?: string; eager?: boolean; caption?: string } = {}): string {
  const sizes = opts.sizes ?? (layout === 'wide' ? '(min-width: 72rem) 46rem, 100vw' : layout === 'tall' ? '(min-width: 60rem) 28rem, 100vw' : '(min-width: 60rem) 22rem, 100vw');
  return `<figure class="fig fig-${layout}" data-asset="${a.id}"><a class="fig-open" href="${imageUrl(a)}" data-view="${a.id}">${img(a, { sizes, eager: opts.eager })}</a><figcaption>${esc(opts.caption ?? a.caption)}<small>${creditLine(a)}</small></figcaption></figure>`;
}
