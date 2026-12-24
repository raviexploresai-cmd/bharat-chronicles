/** Dims the tracks a reader has switched off. */
export {};
const rail = document.querySelector<HTMLElement>('.rail')!;
for (const b of rail.querySelectorAll<HTMLButtonElement>('[data-track]')) b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', String(on));
  for (const l of rail.querySelectorAll(`.rail-lane.t-${b.dataset.track}`)) l.classList.toggle('is-off', !on);
});
