/** Narrows a list that is already on the page. The choice is kept in the address, so a view can be shared. */
const form = document.querySelector<HTMLFormElement>('[data-finder]');
if (form) {
  const items = [...document.querySelectorAll<HTMLElement>('[data-item]')];
  const dots = new Map([...document.querySelectorAll<SVGElement>('[data-dot]')].map((d) => [d.dataset.dot!, d]));
  const groups = [...document.querySelectorAll<HTMLElement>('[data-group]')];
  const lists = [...document.querySelectorAll<HTMLElement>('[data-list]')];
  const out = form.querySelector('[data-count]')!, clear = form.querySelector<HTMLButtonElement>('[data-clear]')!, nothing = document.querySelector<HTMLElement>('[data-nothing]')!;
  const fields = [...form.querySelectorAll<HTMLSelectElement | HTMLInputElement>('select, input')];
  const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const texts = new Map(items.map((i) => [i, fold(i.dataset.find ?? '')]));

  const apply = (write = true) => {
    const set = fields.filter((f) => f.value.trim());
    let n = 0;
    for (const i of items) {
      const ok = set.every((f) => (f.name === 'q' ? fold(f.value).split(/\s+/).every((w) => texts.get(i)!.includes(w)) : (i.dataset[f.name] ?? '').split('|').includes(f.value)));
      i.hidden = !ok;
      if (ok) n++;
      dots.get(i.dataset.item!)?.classList.toggle('is-off', !ok);
    }
    for (const g of groups) g.hidden = !g.querySelector('[data-item]:not([hidden])');
    for (const l of lists) l.classList.toggle('is-filtered', set.length > 0);
    for (const f of fields) f.classList.toggle('is-set', !!f.value);
    out.textContent = set.length ? `${n} of ${items.length}` : `${items.length} entries`;
    clear.hidden = !set.length;
    nothing.hidden = n > 0;
    if (write) {
      const q = new URLSearchParams(set.map((f) => [f.name, f.value.trim()]));
      history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
    }
  };
  const q = new URLSearchParams(location.search);
  for (const f of fields) { const v = q.get(f.name); if (v !== null) f.value = v; }
  if (fields.some((f) => f.value)) apply(false); else for (const f of fields) f.value = f.value ?? '';
  form.addEventListener('input', () => apply());
  form.addEventListener('submit', (e) => { e.preventDefault(); apply(); });
  clear.addEventListener('click', () => { for (const f of fields) f.value = ''; apply(); fields[0].focus(); });
  const toggle = form.querySelector<HTMLButtonElement>('[data-more]');
  toggle?.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(form.classList.toggle('is-open'))));
  const size = () => document.documentElement.style.setProperty('--finder', `${form.offsetHeight}px`);
  size(); addEventListener('resize', size);

  // a card and its dot on the map light up together
  if (dots.size) for (const [on, type] of [[true, 'mouseover'], [false, 'mouseout'], [true, 'focusin'], [false, 'focusout']] as const) document.addEventListener(type, (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-item]')?.dataset.item;
    if (id) dots.get(id)?.classList.toggle('is-hot', on);
  });
}
export {};
