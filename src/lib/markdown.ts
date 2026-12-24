/**
 * Article Markdown. Standard Markdown plus four additions, all checked at build time:
 *   [[entry-id]] or [[entry-id|words]]     link to another entry (in a table: [[entry-id\|words]])
 *   [@source-id] or [@a, ch. 3; @b]        numbered citation
 *   ![[asset-id]] or ![[asset-id|wide]]    figure with its own caption and credit (alone on a line)
 *   ::map 250BCE polity-id                 locator map from the atlas data (alone on a line)
 */
import MarkdownIt from 'markdown-it';

export interface RenderHooks {
  /** `before` is the text of the paragraph or table cell up to the link. */
  link(id: string, words: string | undefined, before: string): string;
  cite(refs: { id: string; at?: string }[]): string;
  figure(id: string, layout: string): string;
  map(args: string): string;
}
export interface Heading { id: string; text: string; level: number }

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** A title as the words of a link: "war with the [[cholas]]" reads "war with the Chola Empire", not "with the The Chola Empire". */
export function fit(title: string, before: string): string {
  const article = /^(?:The|An?) (?=\S)/.exec(title)?.[0];
  if (!article) return title;
  const words = before.replace(/\[@[^\]]+\]/g, '').replace(/[\s*_“"(]+$/, '');
  if (/(?:^|\s)(?:the|an?)$/i.test(words)) return title.slice(article.length);
  return !words || /[.!?:]$/.test(words) ? title : title[0].toLowerCase() + title.slice(1);
}

export function render(src: string, hooks: RenderHooks): { html: string; headings: Heading[] } {
  const md = new MarkdownIt({ html: false, linkify: false, typographer: true, quotes: '“”‘’' });
  const headings: Heading[] = [];

  md.inline.ruler.before('link', 'entry_link', (st, silent) => {
    const m = /^\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/.exec(st.src.slice(st.pos, st.pos + 200));
    if (!m) return false;
    if (!silent) { const t = st.push('raw_html', '', 0); t.content = hooks.link(m[1], m[2], st.src.slice(0, st.pos)); }
    st.pos += m[0].length;
    return true;
  });
  md.inline.ruler.before('link', 'citation', (st, silent) => {
    const m = /^\[@([^\]]+)\]/.exec(st.src.slice(st.pos, st.pos + 300));
    if (!m) return false;
    if (!silent) { const t = st.push('raw_html', '', 0); t.content = hooks.cite(parseCite(m[1])); }
    st.pos += m[0].length;
    return true;
  });
  md.renderer.rules.raw_html = (t, i) => t[i].content;

  md.block.ruler.before('paragraph', 'embeds', (st, line, _end, silent) => {
    const text = st.src.slice(st.bMarks[line] + st.tShift[line], st.eMarks[line]).trim();
    const fig = /^!\[\[([a-z0-9-]+)(?:\|(wide|left|right|tall))?\]\]$/.exec(text);
    const map = /^::map (.+)$/.exec(text);
    if (!fig && !map) return false;
    if (!silent) { const t = st.push('raw_block', '', 0); t.content = fig ? hooks.figure(fig[1], fig[2] ?? 'wide') : hooks.map(map![1]); }
    st.line = line + 1;
    return true;
  }, { alt: ['paragraph'] });
  md.renderer.rules.raw_block = (t, i) => t[i].content;

  md.renderer.rules.heading_open = (t, i) => {
    const text = t[i + 1].children!.filter((c) => c.type === 'text' || c.type === 'code_inline').map((c) => c.content).join('');
    const id = slugify(text);
    headings.push({ id, text, level: Number(t[i].tag[1]) });
    return `<${t[i].tag} id="${id}">`;
  };
  md.renderer.rules.table_open = () => '<div class="table-scroll" tabindex="0" role="region" aria-label="Table"><table>';
  md.renderer.rules.table_close = () => '</table></div>';
  // citations follow the punctuation, without a space: “… of Kalinga.¹”
  const tokens = md.parse(src.replace(/\s+(\[@[^\]]+\])([.,;:?!]?)/g, '$2$1'), {});
  // Where the first column has no heading, the first cell of a row is the name of the row.
  let unnamed = false;
  tokens.forEach((t, i) => {
    if (t.type === 'table_open') unnamed = tokens[i + 4].content === '';   // table, thead, tr, th, its text
    if (unnamed && t.type === 'tr_open' && tokens[i + 1].type === 'td_open') { tokens[i + 1].tag = tokens[i + 3].tag = 'th'; tokens[i + 1].attrSet('scope', 'row'); }
  });
  return { html: md.renderer.render(tokens, md.options, {}), headings };
}

export function parseCite(s: string): { id: string; at?: string }[] {
  return s.split(';').map((p) => {
    const m = /^@?([a-z0-9-]+)(?:,\s*(.+))?$/.exec(p.trim());
    if (!m) throw new Error(`Cannot read citation "${p}"`);
    return { id: m[1], at: m[2] };
  });
}
/** Ids an article points to, for validation and for the "mentioned in" graph. */
export const linkedIds = (src: string) => [...src.matchAll(/(?<!!)\[\[([a-z0-9-]+)/g)].map((m) => m[1]);
export const figureIds = (src: string) => [...src.matchAll(/!\[\[([a-z0-9-]+)/g)].map((m) => m[1]);
export const citedIds = (src: string) => [...src.matchAll(/\[@([^\]]+)\]/g)].flatMap((m) => parseCite(m[1]).map((c) => c.id));
export const plain = (src: string) => src
  .replace(/!\[\[[^\]]+\]\]|::map .+/g, '').replace(/\[@[^\]]+\]/g, '')
  .replace(/\[\[[a-z0-9-]+\\?\|([^\]]+)\]\]/g, '$1').replace(/\[\[([a-z0-9-]+)\]\]/g, (_, s) => s.replace(/-/g, ' '))
  .replace(/[#>*_`|]/g, '').replace(/\s+/g, ' ').trim();
