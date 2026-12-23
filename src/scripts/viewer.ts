/** Full-screen picture viewer: zoom with the wheel, buttons, double click or pinch; drag to move; arrows to turn. */
import '../styles/viewer.css';

let dialog: HTMLDialogElement | undefined;
let image: HTMLImageElement, caption: HTMLElement, stage: HTMLElement, count: HTMLElement;
let list: HTMLAnchorElement[] = [];
let index = 0, scale = 1, x = 0, y = 0;
const pointers = new Map<number, PointerEvent>();

function build() {
  dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label', 'Picture viewer');
  dialog.innerHTML = `<div class="v-stage"><img alt="" draggable="false"></div>
    <div class="v-bar"><button type="button" data-v="prev" aria-label="Previous picture">←</button><span class="v-count" aria-live="polite"></span><button type="button" data-v="next" aria-label="Next picture">→</button>
    <span class="v-gap"></span><button type="button" data-v="out" aria-label="Zoom out">−</button><button type="button" data-v="in" aria-label="Zoom in">+</button><button type="button" data-v="close" aria-label="Close">✕</button></div>
    <div class="v-cap"></div>`;
  document.body.append(dialog);
  stage = dialog.querySelector('.v-stage')!; image = dialog.querySelector('img')!; caption = dialog.querySelector('.v-cap')!; count = dialog.querySelector('.v-count')!;

  dialog.addEventListener('click', (e) => {
    const act = (e.target as HTMLElement).closest<HTMLElement>('[data-v]')?.dataset.v;
    if (act === 'close') dialog!.close();
    else if (act === 'prev') show(index - 1);
    else if (act === 'next') show(index + 1);
    else if (act === 'in') zoom(1.5);
    else if (act === 'out') zoom(1 / 1.5);
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
    else if (e.key === '+' || e.key === '=') zoom(1.5);
    else if (e.key === '-') zoom(1 / 1.5);
    else return;
    e.preventDefault();
  });
  dialog.addEventListener('close', () => list[index]?.focus());
  stage.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY); }, { passive: false });
  stage.addEventListener('dblclick', (e) => (scale > 1.05 ? reset() : zoom(2.6, e.clientX, e.clientY)));
  stage.addEventListener('pointerdown', (e) => { stage.setPointerCapture(e.pointerId); pointers.set(e.pointerId, e); });
  stage.addEventListener('pointermove', (e) => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    if (pointers.size === 1) { if (scale > 1) { x += e.clientX - last.clientX; y += e.clientY - last.clientY; draw(); } }
    else {
      const other = [...pointers.values()].find((p) => p.pointerId !== e.pointerId)!;
      const d = (p: PointerEvent) => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
      zoom(d(e) / Math.max(d(last), 1), (e.clientX + other.clientX) / 2, (e.clientY + other.clientY) / 2);
    }
    pointers.set(e.pointerId, e);
  });
  for (const t of ['pointerup', 'pointercancel'] as const) stage.addEventListener(t, (e) => pointers.delete(e.pointerId));
}
const draw = () => { image.style.transform = `translate(${x}px, ${y}px) scale(${scale})`; stage.classList.toggle('is-zoomed', scale > 1.01); };
const reset = () => { scale = 1; x = 0; y = 0; draw(); };
function zoom(by: number, cx?: number, cy?: number) {
  const next = Math.min(Math.max(scale * by, 1), 8), r = stage.getBoundingClientRect();
  const px = (cx ?? r.left + r.width / 2) - r.left - r.width / 2, py = (cy ?? r.top + r.height / 2) - r.top - r.height / 2;
  x = px - ((px - x) * next) / scale; y = py - ((py - y) * next) / scale; scale = next;
  if (scale === 1) { x = 0; y = 0; }
  draw();
}
function show(i: number) {
  index = (i + list.length) % list.length;
  const a = list[index], thumb = a.querySelector('img');
  reset();
  image.src = a.href; image.alt = thumb?.alt ?? a.dataset.alt ?? '';
  caption.innerHTML = a.closest('figure')?.querySelector('figcaption')?.innerHTML ?? '';
  if (!caption.innerHTML) caption.textContent = a.dataset.caption ?? image.alt;
  count.textContent = list.length > 1 ? `${index + 1} of ${list.length}` : '';
  for (const b of dialog!.querySelectorAll<HTMLElement>('[data-v=prev],[data-v=next]')) b.hidden = list.length < 2;
}
export function open(a: HTMLAnchorElement) {
  if (!dialog) build();
  const seen = new Set<string>();
  list = [...document.querySelectorAll<HTMLAnchorElement>('[data-view]')].filter((l) => l.offsetParent !== null && (l === a || !seen.has(l.href)) && seen.add(l.href));
  show(Math.max(list.indexOf(a), 0));
  dialog!.showModal();
}
