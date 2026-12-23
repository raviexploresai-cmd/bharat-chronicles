/** Small cards that appear when a pointer or the keyboard rests on a link to another entry. */
interface Card { t: string; s: string; d: string; k: string; i?: string; a?: string }
let cards: Promise<Record<string, Card>> | undefined;
let box: HTMLElement | undefined;
let timer = 0;

async function show(a: HTMLElement) {
  cards ??= fetch(`${document.documentElement.dataset.base}/data/cards.json`).then((r) => r.json());
  const c = (await cards)[a.dataset.k!];
  if (!c || !a.isConnected || !a.matches(':hover, :focus-visible')) return;
  box ??= document.body.appendChild(Object.assign(document.createElement('div'), { className: 'peek', id: 'peek' }));
  box.dataset.age = c.a ?? '';
  box.innerHTML = '';
  if (c.i) box.append(Object.assign(document.createElement('img'), { src: c.i, alt: '' }));
  const text = document.createElement('div');
  for (const [tag, value] of [['small', c.d ? `${c.k}, ${c.d}` : c.k], ['strong', c.t], ['p', c.s]] as const) text.append(Object.assign(document.createElement(tag), { textContent: value }));
  box.append(text);
  const r = a.getClientRects()[0], w = Math.min(360, innerWidth - 24);
  box.style.width = `${w}px`;
  box.style.left = `${Math.min(Math.max(r.left, 12), innerWidth - w - 12)}px`;
  box.classList.add('is-on');
  const below = r.bottom + 10 + box.offsetHeight < innerHeight;
  box.style.top = `${below ? r.bottom + 10 : Math.max(r.top - box.offsetHeight - 10, 8)}px`;
}
const hide = () => { clearTimeout(timer); box?.classList.remove('is-on'); };

export function start() {
  for (const type of ['mouseover', 'focusin'] as const) document.addEventListener(type, (e) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-k]');
    if (!a) return;
    clearTimeout(timer);
    timer = window.setTimeout(() => show(a), 220);
  });
  for (const type of ['mouseout', 'focusout'] as const) document.addEventListener(type, (e) => { if ((e.target as Element).closest('[data-k]')) hide(); });
  addEventListener('scroll', hide, { passive: true });
}
