/** The activities under /discover/. Questions and answers are already in the page; this decides what shows when. */
import { toPos, toYear } from '../lib/timescale.ts';
import { year } from '../lib/dates.ts';

const play = document.querySelector<HTMLElement>('[data-play]')!;
const $ = <T extends HTMLElement>(s: string, el: ParentNode = play) => el.querySelector<T>(s)!;
const $$ = <T extends HTMLElement>(s: string, el: ParentNode = play) => [...el.querySelectorAll<T>(s)];

/** Rounded the way one would say it: to a century in prehistory, to a decade in the Middle Ages. */
const round = (y: number) => { const s = y < -3000 ? 100 : y < 1000 ? 50 : y < 1700 ? 10 : 5, r = Math.round(y / s) * s; return r === 0 ? 1 : r; };
const span = (n: number) => (n >= 1000 ? `${(Math.round(n / 100) * 100).toLocaleString('en-GB')} years` : n >= 100 ? `${Math.round(n / 10) * 10} years` : `${n} year${n === 1 ? '' : 's'}`);

const box = play.querySelector<HTMLElement>('[data-rounds]');
if (box) {
  const all = $$('[data-round]', box), end = $('[data-end]'), dating = play.dataset.play === 'dates';
  let queue: HTMLElement[] = [], done: { el: HTMLElement; ok: boolean; say: string }[] = [];
  const deal = () => {
    queue = [...all]; done = [];
    for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [queue[i], queue[j]] = [queue[j], queue[i]]; }
    queue = queue.slice(0, Number(box.dataset.rounds));
    for (const r of all) {
      r.classList.remove('now', 'done'); delete r.dataset.steps;
      for (const b of $$<HTMLButtonElement>('button, input', r)) { b.disabled = false; b.classList.remove('is-right', 'is-wrong'); }
      const pic = $('.round-zoom', r); if (pic) pic.style.setProperty('--z', pic.dataset.z!);
      const mark = r.querySelector<HTMLElement>('.dater-ages b'); if (mark) mark.hidden = true;
      const input = r.querySelector<HTMLInputElement>('input'); if (input) { input.value = '500'; tell(input); }
    }
    end.hidden = true;
    next(false);
  };
  const tell = (i: HTMLInputElement) => { const y = year(round(toYear(+i.value))); i.closest('form')!.querySelector('output')!.textContent = y; i.setAttribute('aria-valuetext', y); };
  const next = (move = true) => {
    for (const r of all) r.classList.remove('now');
    const r = queue.shift();
    if (!r) return finish();
    r.classList.add('now');
    $('[data-next]', r).textContent = queue.length ? `Next (${queue.length} to go)` : 'See the result';
    if (move) { play.scrollIntoView({ block: 'start' }); $<HTMLElement>('h2', r).setAttribute('tabindex', '-1'); $('h2', r).focus({ preventScroll: true }); }
  };
  const answer = (r: HTMLElement, ok: boolean, verdict: string, say: string) => {
    r.classList.add('done');
    for (const b of $$<HTMLButtonElement>('[data-opt], [data-date] button, input, [data-back]', r)) b.disabled = true;
    $('[data-verdict]', r).textContent = verdict;
    done.push({ el: r, ok, say });
    $('.round-ans', r).focus({ preventScroll: true });
    if ($('.round-ans', r).getBoundingClientRect().bottom > innerHeight) $('.round-ans', r).scrollIntoView({ block: 'nearest' });
  };
  const finish = () => {
    end.hidden = false;
    const n = done.filter((d) => d.ok).length;
    $('[data-result]').textContent = dating ? `${n} of ${done.length} within a century` : `${n} of ${done.length} at first sight`;
    $('[data-list]').replaceChildren(...done.map((d) => { const li = document.createElement('li'), a = $('h3 a', d.el).cloneNode(true), s = document.createElement('span'); s.textContent = d.say; li.append(a, s); return li; }));
    end.focus({ preventScroll: true }); play.scrollIntoView({ block: 'start' });
  };
  box.addEventListener('input', (e) => { if ((e.target as HTMLElement).matches('input')) tell(e.target as HTMLInputElement); });
  box.addEventListener('submit', (e) => {
    e.preventDefault();
    const r = (e.target as HTMLElement).closest<HTMLElement>('[data-round]')!, a = +r.dataset.a!, b = +r.dataset.b!, y = round(toYear(+$<HTMLInputElement>('input', r).value));
    // the calendar has no year 0
    const gap = (from: number, to: number) => to - from - (from < 0 && to > 0 ? 1 : 0), off = y < a ? gap(y, a) : y > b ? gap(b, y) : 0;
    const mark = $('.dater-ages b', r); mark.hidden = false; mark.style.left = `${toPos(a) / 10}%`; mark.style.width = `${Math.max((toPos(b) - toPos(a)) / 10, 0.8)}%`;
    const says = off === 0 ? 'Right on the date.' : `${span(off)} too ${y < a ? 'early' : 'late'}.`;
    answer(r, off <= 100, says, `you said ${year(y)}`);
  });
  box.addEventListener('click', (e) => {
    const t = e.target as HTMLElement, r = t.closest<HTMLElement>('[data-round]')!;
    if (t.closest('[data-next]')) return next();
    if (t.closest('[data-back]')) {
      const pic = $('.round-zoom', r), z = Number(pic.style.getPropertyValue('--z')), to = z > 2.2 ? z / 1.8 : 1;
      pic.style.setProperty('--z', String(to)); r.dataset.steps = String(Number(r.dataset.steps ?? 0) + 1);
      if (to === 1) $<HTMLButtonElement>('[data-back]', r).disabled = true;
      return;
    }
    const o = t.closest<HTMLElement>('[data-opt]');
    if (!o) return;
    const ok = 'ok' in o.dataset;
    o.classList.add(ok ? 'is-right' : 'is-wrong'); $('[data-ok]', r).classList.add('is-right');
    const pic = r.querySelector<HTMLElement>('.round-zoom'), steps = Number(r.dataset.steps ?? 0);
    pic?.style.setProperty('--z', '1');
    const how = !pic ? '' : steps === 0 ? ' without stepping back' : ` after ${steps} step${steps === 1 ? '' : 's'} back`;
    answer(r, ok, ok ? `Yes${how}.` : `No, not ${o.textContent!.replace(/^(The|A|An) /, (m) => m.toLowerCase())}.`, ok ? `right${how}` : `you said ${o.textContent!.replace(/^(The|A|An) /, (m) => m.toLowerCase())}`);
  });
  $('[data-again]').addEventListener('click', deal);
  deal();
}

for (const f of $$<HTMLFormElement>('[data-match]')) f.addEventListener('submit', (e) => {
  e.preventDefault();
  let n = 0; const rows = $$('[data-right]', f);
  for (const li of rows) {
    const s = $<HTMLSelectElement>('select', li), ok = s.value === li.dataset.right;
    li.classList.toggle('is-ok', ok); li.classList.toggle('is-no', !ok && !!s.value); li.classList.toggle('done', !!s.value);
    $('[data-verdict]', li).textContent = !s.value ? '' : ok ? 'Yes.' : `Not ${s.selectedOptions[0].textContent!.replace(/^The /, 'the ')}.`;
    if (ok) n++;
  }
  const open = rows.filter((li) => !$<HTMLSelectElement>('select', li).value).length;
  $('output', f).textContent = `${n} of ${rows.length} right${open ? `, ${open} still to choose` : ''}.`;
});

for (const c of $$('.case')) c.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-try]');
  if (!b) return;
  b.setAttribute('aria-expanded', 'true'); b.parentElement!.classList.add('open');
  const step = b.closest('[data-step]')!;
  step.nextElementSibling?.classList.add('open');
});

for (const o of $$('[data-over]')) {
  const input = $<HTMLInputElement>('input', o), stage = $('.over-stage', o);
  const set = () => stage.style.setProperty('--at', `${input.value}%`);
  input.addEventListener('input', set); set();
  // the scans are large, so each pair is fetched as it comes near
  new IntersectionObserver((l, io) => { if (l.some((x) => x.isIntersecting)) { for (const i of o.querySelectorAll('image[data-href]')) i.setAttribute('href', i.getAttribute('data-href')!); io.disconnect(); } }, { rootMargin: '600px' }).observe(stage);
}
