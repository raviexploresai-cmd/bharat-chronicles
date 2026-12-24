/** Behaviour shared by every page: theme switch, menu, picture viewer and link previews. */
export {};
const root = document.documentElement;

document.querySelector('[data-theme-switch]')?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('bc-theme', root.dataset.theme); } catch { /* private mode */ }
});

const menu = document.querySelector<HTMLButtonElement>('[data-menu]');
const nav = document.getElementById('nav');
menu?.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav!.classList.toggle('is-open'))));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav?.classList.contains('is-open')) { nav.classList.remove('is-open'); menu!.setAttribute('aria-expanded', 'false'); menu!.focus(); }
  if (e.key === '/' && !(e.target as Element).closest('input, textarea, select, [contenteditable]')) { e.preventDefault(); location.href = document.querySelector<HTMLAnchorElement>('.tools a')!.href; }
});

// The viewer and the previews load when first needed.
document.addEventListener('click', async (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('[data-view]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  (await import('./viewer.ts')).open(a);
});
if (matchMedia('(hover: hover) and (pointer: fine)').matches && document.querySelector('[data-k]')) {
  const start = () => import('./previews.ts').then((m) => m.start());
  if ('requestIdleCallback' in window) requestIdleCallback(start); else setTimeout(start, 600);
}
