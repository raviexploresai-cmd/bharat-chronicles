/** Choosing a person in a family chart: shows the card and lights up the line of descent. */
export {};
for (const fam of document.querySelectorAll<HTMLElement>('[data-family]')) {
  const chart = fam.querySelector<HTMLElement>('.fam-chart')!, card = fam.querySelector<HTMLElement>('.fam-card')!, hint = card.innerHTML;
  const rows = new Map([...chart.querySelectorAll<HTMLElement>('li[data-p]')].map((li) => [li.dataset.p!, li])), lines = new Map([...chart.querySelectorAll<HTMLElement>('.fam-line')].map((l) => [l.dataset.to!, l]));
  let now = '';
  const pick = (id: string) => {
    now = id === now ? '' : id;
    chart.classList.toggle('has-pick', !!now);
    for (const x of [...rows.values(), ...lines.values()]) x.classList.remove('is-pick', 'is-kin');
    for (const b of chart.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.closest('li')!.dataset.p === now));
    card.classList.toggle('is-open', !!now);
    if (!now) { card.innerHTML = hint; return; }
    card.replaceChildren(fam.querySelector<HTMLTemplateElement>(`template[data-of="${now}"]`)!.content.cloneNode(true));
    rows.get(now)!.classList.add('is-pick');
    // back to the founder, then out to partners and children
    for (let up: string | undefined = now; up;) { const r: HTMLElement = rows.get(up)!; r.classList.add('is-kin'); lines.get(up)?.classList.add('is-kin'); up = r.dataset.of || r.dataset.with; }
    for (const [k, r] of rows) if (r.dataset.of === now || r.dataset.with === now) { r.classList.add('is-kin'); lines.get(k)?.classList.add('is-kin'); }
  };
  fam.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('li[data-p] button, [data-go]');
    if (t) pick(t.dataset.go ?? t.closest<HTMLElement>('li')!.dataset.p!);
  });
}
