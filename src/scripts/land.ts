/** Decides whether the relief model can be drawn, and fetches it only then. The page reads without it. */
export {};
const stage = document.querySelector<HTMLElement>('[data-stage]')!;
const able = () => { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } };
const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
if (able() && !save) import('./land-model.ts').then((m) => m.start(stage)).catch((e) => console.warn('The relief model could not be drawn.', e));
