/** Two columns of the comparison table at a time. Without this script the whole table shows. */
export {};
const root = document.querySelector<HTMLElement>('[data-compare]')!, [left, right] = [...root.querySelectorAll<HTMLSelectElement>('select')];
const cells = [...root.querySelectorAll<HTMLElement>('[data-s]')], known = new Set([...left.options].map((o) => o.value));
const show = (push = true) => {
  if (left.value === right.value) right.value = [...right.options].find((o) => o.value !== left.value)!.value;
  const two = [left.value, right.value];
  for (const c of cells) { c.hidden = !two.includes(c.dataset.s!); c.style.order = String(two.indexOf(c.dataset.s!)); }
  // in the table itself the second choice must stand on the right
  for (const row of root.querySelectorAll('tr')) { const b = row.querySelector(`[data-s="${two[1]}"]`); if (b) row.append(b); }
  if (push) history.replaceState(null, '', `?a=${two[0]}&b=${two[1]}`);
};
const q = new URLSearchParams(location.search), a = q.get('a'), b = q.get('b');
if (a && known.has(a)) left.value = a;
if (b && known.has(b)) right.value = b;
root.classList.add('is-two');
for (const s of [left, right]) s.addEventListener('change', () => { if (left.value === right.value) (s === left ? right : left).value = s.dataset.was!; s.dataset.was = s.value; show(); });
for (const s of [left, right]) s.addEventListener('focus', () => { s.dataset.was = s.value; });
root.querySelector('[data-swap]')!.addEventListener('click', () => { [left.value, right.value] = [right.value, left.value]; show(); });
for (const p of document.querySelectorAll<HTMLAnchorElement>('[data-pair]')) p.addEventListener('click', (e) => { e.preventDefault(); [left.value, right.value] = p.dataset.pair!.split(' '); show(); root.scrollIntoView({ block: 'start' }); });
show(false);
