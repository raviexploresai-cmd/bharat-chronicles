/** The small time machine on the opening page: a slider that turns through ready-made maps. */
export {};
const box = document.querySelector<HTMLElement>('[data-machine]')!, slide = box.querySelector<HTMLInputElement>('[data-slide]')!, enter = box.querySelector<HTMLAnchorElement>('[data-enter]')!;
const maps = [...box.querySelectorAll<HTMLImageElement>('.tm-map img')], words = [...box.querySelectorAll<HTMLElement>('[data-moment]')];
const load = (i: number) => { const m = maps[i]; if (m && !m.getAttribute('src')) { m.loading = 'eager'; m.src = m.dataset.src!; } };
const show = () => {
  const n = Number(slide.value);
  for (const i of [n, n + 1, n - 1]) load(i);
  maps.forEach((m, i) => m.classList.toggle('is-on', i === n));
  words.forEach((w, i) => { w.hidden = i !== n; });
  const when = words[n].querySelector('.tm-year')!.textContent!;
  slide.setAttribute('aria-valuetext', `${when}, ${words[n].querySelector('h3')!.textContent}`);
  maps[n].alt = `Map of the subcontinent about ${when}`;
  enter.search = `?year=${maps[n].dataset.src!.match(/moment-(-?\d+)/)![1]}`;
};
slide.addEventListener('input', show);
show();
