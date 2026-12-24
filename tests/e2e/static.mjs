/** Reads every built page: links, anchors, pictures, titles, descriptions, headings, structured data, sitemap. No browser. */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export function audit(dir = 'dist') {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(join(d, f.name)) : [join(d, f.name)]));
  const pages = walk(dir).filter((f) => f.endsWith('.html')), problems = [], ids = new Map(), html = new Map(), external = new Map();
  for (const f of pages) { const t = readFileSync(f, 'utf8'); html.set(f, t); ids.set(f, new Set([...t.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))); }
  const un = (s) => s.replace(/&amp;/g, '&').replace(/&#38;/g, '&').replace(/&quot;/g, '"');
  const fileOf = (p) => { const f = join(dir, decodeURIComponent(p)); return existsSync(f) ? (statSync(f).isDirectory() ? join(f, 'index.html') : f) : null; };
  const titles = new Map(), descriptions = new Map(); let links = 0, pictures = 0;
  for (const [f, t] of html) {
    const where = f.slice(dir.length).replace(/index\.html$/, ''), say = (x) => problems.push(`${where}: ${x}`);
    const title = t.match(/<title>([^<]*)<\/title>/)?.[1], desc = t.match(/<meta name="description" content="([^"]*)"/)?.[1];
    if (!title) say('no title'); if (!desc) say('no description');
    if (!f.endsWith('404.html')) {
      if (titles.has(title)) say(`same title as ${titles.get(title)}`); else titles.set(title, where);
      if (descriptions.has(desc)) say(`same description as ${descriptions.get(desc)}`); else descriptions.set(desc, where);
      const canon = t.match(/<link rel="canonical" href="([^"]*)"/)?.[1]; if (!canon || new URL(canon).pathname !== where) say(`canonical is ${canon}`);
    }
    if (!/<html lang="/.test(t)) say('no language');
    const h1 = (t.match(/<h1[\s>]/g) ?? []).length; if (h1 !== 1) say(`${h1} main headings`);
    const seen = new Set(); for (const [, i] of t.matchAll(/<(?!symbol|use|clipPath)[a-zA-Z][^>]*?\sid="([^"]+)"/g)) { if (seen.has(i)) say(`id "${i}" used twice`); seen.add(i); }
    for (const [, j] of t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(j); } catch { say('structured data is not JSON'); }
    // Slips a reader would see: "the The Chola Empire", or marks of the text format that were never turned into HTML.
    const text = t.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, '').replace(/<\/?(?:a|em|strong|cite|span|sup)\b[^>]*>/g, '').replace(/<[^>]+>/g, '\n');
    for (const [x] of text.matchAll(/.{0,20}(?:\b(of|to|by|from|with|and|is) \1 |\b(?:the|an?) (?:the|an?) |\[\[|\[@|\*[A-Za-z][^*\n]{0,40}\*)/gi)) say(`slip in the text: "${x.trim()}"`);
    for (const [tag] of t.matchAll(/<img\b[^>]*>/g)) {
      pictures++;
      if (!/\salt(="|\s|>)/.test(tag)) say(`picture without alt: ${tag.slice(0, 90)}`);
      if (!/\swidth="/.test(tag) || !/\sheight="/.test(tag)) say(`picture without size: ${tag.slice(0, 90)}`);
      for (const u of [...(tag.match(/\ssrc="([^"]*)"/)?.slice(1) ?? []), ...(tag.match(/\ssrcset="([^"]*)"/)?.[1].split(',').map((x) => x.trim().split(' ')[0]) ?? [])]) if (u.startsWith('/') && !fileOf(u)) say(`missing picture ${u}`); else if (/^https?:/.test(u)) say(`picture from another site ${u}`);
    }
    for (const [, raw] of t.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
      const u = un(raw); links++;
      if (/^https?:/.test(u)) { if (!external.has(u)) external.set(u, where); continue; }
      if (/^(mailto|tel):/.test(u)) continue;
      const url = new URL(u, `http://x${where}`), target = fileOf(url.pathname);
      if (!target) { say(`broken link ${u}`); continue; }
      if (url.hash.length > 1 && target.endsWith('.html') && !ids.get(target)?.has(decodeURIComponent(url.hash.slice(1)))) say(`link to a missing place ${u}`);
    }
  }
  const map = walk(dir).filter((f) => /sitemap-\d+\.xml$/.test(f)).flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
  for (const p of map) if (!fileOf(p)) problems.push(`sitemap: ${p} does not exist`);
  const listed = new Set(map); for (const f of pages) { const p = f.slice(dir.length).replace(/index\.html$/, ''); if (!listed.has(p) && !/404|noindex/.test(p) && !/name="robots" content="noindex"/.test(html.get(f))) problems.push(`sitemap: ${p} is missing`); }
  if (!existsSync(join(dir, 'robots.txt'))) problems.push('robots.txt is missing');
  return { pages: pages.length, links, pictures, external, problems, paths: map };
}
if (process.argv[1]?.endsWith('static.mjs')) { const r = audit(); console.log(`${r.pages} pages, ${r.links.toLocaleString('en-GB')} links, ${r.pictures.toLocaleString('en-GB')} pictures, ${r.external.size} outside addresses, ${r.problems.length} problems`); for (const p of r.problems.slice(0, 60)) console.log('-', p); process.exit(r.problems.length ? 1 : 0); }
