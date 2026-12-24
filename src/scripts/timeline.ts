/** The timeline: ten streams side by side, drawn on the same uneven scale as the atlas slider. */
import { toPos, toYear } from '../lib/timescale.ts';

interface Item { id: string; t: string; a: number; b?: number; c?: true; d: string; s: string; w: number; g?: string; u: string; k: string }
const root = document.querySelector<HTMLElement>('[data-timeline]')!;
const scroller = root.querySelector<HTMLElement>('.tl-scroll')!, rows = [...root.querySelectorAll<HTMLElement>('[data-stream]')];
const status = root.querySelector<HTMLElement>('[data-status]')!;
const WIDTHS = [4600, 9000, 16000], LANE = 27;
let items: Item[] = [], zoom = Number(new URLSearchParams(location.search).get('zoom') ?? 1) || 1;
const measure = document.createElement('canvas').getContext('2d')!;

function draw() {
  const W = WIDTHS[zoom - 1], px = (y: number) => (toPos(y) / 1000) * W;
  root.style.setProperty('--w', `${W}px`);
  measure.font = `560 15px ${getComputedStyle(document.documentElement).getPropertyValue('--ui')}`;
  let shown = 0;
  for (const row of rows) {
    const track = row.querySelector<HTMLElement>('.tl-track')!;
    const list = items.filter((i) => i.s === row.dataset.stream && i.w <= zoom);
    // long spans first, so that states form the floor and people and events sit above them
    list.sort((x, y) => Number(y.k === 'polity' || y.k === 'culture') - Number(x.k === 'polity' || x.k === 'culture') || x.a - y.a);
    const lanes: [number, number][][] = [];
    track.replaceChildren(...list.map((i) => {
      const x0 = px(i.a), x1 = i.b !== undefined ? Math.max(px(i.b), x0) : x0, wide = x1 - x0, label = measure.measureText(i.t).width + 12;
      const inBar = wide > label + 6, bar = wide > 10, end = inBar ? x1 : (bar ? x1 : x0 + 12) + label;
      let lane = lanes.findIndex((l) => l.every(([a, b]) => end + 8 < a || x0 - 6 > b));
      if (lane < 0) { lane = lanes.length; lanes.push([]); }
      lanes[lane].push([x0, end]);
      const a = document.createElement('a');
      a.href = i.u; a.dataset.k = i.id; a.className = `tl-item${bar ? '' : ' is-point'}${inBar ? ' is-in' : ''}${i.c ? ' is-soft' : ''} k-${i.k}`;
      if (i.g) a.dataset.age = i.g;
      a.style.cssText = `left:${x0.toFixed(1)}px;top:${lane * LANE}px;--b:${Math.max(wide, 0).toFixed(1)}px`;
      a.append(document.createElement('i'), Object.assign(document.createElement('span'), { textContent: i.t }), Object.assign(document.createElement('span'), { className: 'sr', textContent: `, ${i.d}` }));
      return a;
    }));
    track.style.height = `${Math.max(lanes.length, 1) * LANE + 10}px`;
    if (!row.hidden) shown += list.length;
  }
  status.textContent = `${shown} of ${items.length} entries shown`;
  for (const b of root.querySelectorAll<HTMLButtonElement>('[data-zoom]')) b.setAttribute('aria-pressed', String(Number(b.dataset.zoom) === zoom));
}
/** Keeps the year in the middle of the window where it is while the scale changes. */
function setZoom(z: number) {
  const mid = toYear(((scroller.scrollLeft + scroller.clientWidth / 2) / WIDTHS[zoom - 1]) * 1000);
  zoom = z; draw();
  scroller.scrollLeft = (toPos(mid) / 1000) * WIDTHS[z - 1] - scroller.clientWidth / 2;
}
const goTo = (y: number, smooth = true) => scroller.scrollTo({ left: (toPos(y) / 1000) * WIDTHS[zoom - 1] - 24, behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });

fetch(`${document.documentElement.dataset.base}/data/timeline.json`).then((r) => r.json()).then((d: Item[]) => {
  items = d;
  root.classList.add('is-ready');
  draw();
  goTo(Number(new URLSearchParams(location.search).get('year')) || -700, false);
}).catch(() => { status.textContent = 'The timeline could not be loaded. The list below holds the same entries.'; });

root.addEventListener('click', (e) => {
  const z = (e.target as Element).closest<HTMLElement>('[data-zoom]'), a = (e.target as Element).closest<HTMLElement>('[data-goto]');
  if (z) setZoom(Number(z.dataset.zoom)); else if (a) goTo(Number(a.dataset.goto));
});
root.addEventListener('change', (e) => {
  const c = e.target as HTMLInputElement;
  if (!c.matches('[data-toggle]')) return;
  rows.find((r) => r.dataset.stream === c.value)!.hidden = !c.checked;
  draw();
});
// drag with a mouse, as on a map
let from: [number, number] | undefined, moved = false;
scroller.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) { from = [e.clientX, scroller.scrollLeft]; moved = false; } });
addEventListener('pointermove', (e) => { if (!from) return; const d = e.clientX - from[0]; if (Math.abs(d) > 4) { moved = true; scroller.classList.add('is-drag'); } if (moved) scroller.scrollLeft = from[1] - d; });
addEventListener('pointerup', () => { from = undefined; setTimeout(() => scroller.classList.remove('is-drag')); });
scroller.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
scroller.addEventListener('dragstart', (e) => e.preventDefault());
