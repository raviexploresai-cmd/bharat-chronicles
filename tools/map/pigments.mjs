/**
 * Gives every state a colour that differs from the states drawn near it at the same time, and from those named with it under a map in an article.
 * Writes data/atlas/pigments.json. Run after changing public/atlas/extents.json or a map in an article: node tools/map/pigments.mjs
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const PIGMENTS = ['#B4472E', '#2F5D8C', '#C08A1E', '#3F7A5B', '#7A4B8C', '#1F7F86', '#9C3553', '#6C7F2A', '#4C58A6', '#8A5A2B', '#A05080', '#5C6B78'];
/** Chosen by hand: the large empires keep the colour a reader learns. */
const FIXED = {
  'maurya-empire': '#B4472E', 'gupta-empire': '#C08A1E', 'mughal-empire': '#3F7A5B', 'delhi-sultanate': '#1F7F86', 'east-india-company': '#9C3553', 'british-raj': '#9C3553',
  marathas: '#C0701E', vijayanagara: '#9C3553', cholas: '#B4472E', palas: '#1F7F86', rashtrakutas: '#7A4B8C', 'gurjara-pratiharas': '#C08A1E', 'kushan-empire': '#4C58A6', satavahanas: '#8A5A2B', 'sikh-empire': '#2F5D8C', 'indus-civilisation': '#A8643A',
};
const { extents } = JSON.parse(readFileSync('public/atlas/extents.json', 'utf8'));
const lab = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92));
  const l = Math.cbrt(0.4122 * c[0] + 0.5363 * c[1] + 0.0515 * c[2]), m = Math.cbrt(0.2119 * c[0] + 0.6807 * c[1] + 0.1074 * c[2]), s = Math.cbrt(0.0883 * c[0] + 0.2817 * c[1] + 0.63 * c[2]);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; };
const gap = (a, b) => Math.hypot(...lab(a).map((v, i) => (v - lab(b)[i]) * 100));
const by = new Map();
for (const x of extents) if (x.e) (by.get(x.e) ?? by.set(x.e, []).get(x.e)).push(x);
const size = (id) => by.get(id).reduce((s, x) => s + Math.sqrt(x.s) * Math.min(x.b - x.a + 1, 200), 0);
const out = { ...Object.fromEntries(Object.entries(FIXED).filter(([id]) => by.has(id))) };
/** How closely two states share the map: overlapping years, and nearness of their middles. */
const touch = (a, b) => { let t = 0; for (const x of by.get(a)) for (const y of by.get(b)) { const years = Math.min(x.b, y.b) - Math.max(x.a, y.a); if (years >= 0) t = Math.max(t, Math.min(1, (years + 5) / 30) / (1 + Math.max(0, Math.hypot(x.c[0] - y.c[0], x.c[1] - y.c[1]) - (x.w + y.w) / 2) / 60)); } return t; };
/** Pairs of states that share the legend of one map in an article, however far apart they lie. */
const legends = readdirSync('content/en', { recursive: true }).filter((f) => f.endsWith('.md')).flatMap((f) => [...readFileSync(`content/en/${f}`, 'utf8').matchAll(/^::map \S+ (.+)$/gm)].map((m) => m[1].trim().split(/\s+/)));
const near = (a, b) => (legends.some((l) => l.includes(a) && l.includes(b)) ? 2 : touch(a, b));
for (const id of [...by.keys()].filter((x) => !out[x]).sort((a, b) => size(b) - size(a))) {
  const cost = (p) => Object.entries(out).reduce((s, [o, c]) => s + near(id, o) * Math.exp(-gap(p, c) / 6), 0);
  out[id] = PIGMENTS.map((p, i) => [cost(p) + i * 1e-6, p]).sort((a, b) => a[0] - b[0])[0][1];
}
writeFileSync('data/atlas/pigments.json', `${JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 1)}\n`);
console.log(Object.keys(out).length, 'states coloured');
