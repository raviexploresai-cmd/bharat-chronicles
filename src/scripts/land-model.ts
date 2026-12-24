/** The relief model: a height field from open elevation data, painted in the browser and turned to each view as it is read. */
import { AmbientLight, BufferAttribute, BufferGeometry, CanvasTexture, DirectionalLight, Mesh, MeshLambertMaterial, PerspectiveCamera, SRGBColorSpace, Scene, Vector3, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { LandData } from '../lib/land.ts';

const W = 1000, H = 965.1, TALL = 16, KM = 4.3; // map units; vertical exaggeration; km in one unit
interface Base { land: string; lakes: string; rivers: { d: string; r: number }[] }

const picture = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

/** Heights in map units on a grid; the file holds square roots, with sea level at 40 (tools/map/build_relief.py). */
function heights(img: HTMLImageElement) {
  const w = img.naturalWidth, h = img.naturalHeight, c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, w, h).data, metres = new Float32Array(w * h);
  for (let i = 0; i < metres.length; i++) metres[i] = Math.max((px[i * 4] - 40) / 215, 0) ** 2 * 8800;
  return { w, h, metres };
}
/** Colours by height: green coast, straw plains, brown hills, snow. */
const TINT: [number, number[]][] = [[0, [166, 172, 118]], [60, [196, 190, 134]], [300, [214, 194, 142]], [700, [198, 160, 106]], [1500, [160, 114, 74]], [3000, [132, 100, 78]], [4600, [176, 158, 142]], [5600, [250, 246, 240]]];
const tint = (m: number) => { let k = 1; while (k < TINT.length - 1 && TINT[k][0] < m) k++; const [a, p] = TINT[k - 1], [b, q] = TINT[k], t = Math.min(Math.max((m - a) / (b - a), 0), 1); return p.map((v, i) => v + (q[i] - v) * t); };

function paint(field: ReturnType<typeof heights>, base: Base, relief: HTMLImageElement, size: number) {
  const c = document.createElement('canvas'), g = c.getContext('2d')!, k = size / W;
  c.width = size; c.height = Math.round((size * H) / W);
  g.fillStyle = '#1c2a5c'; g.fillRect(0, 0, c.width, c.height);
  const s = new OffscreenCanvas(field.w, field.h), sg = s.getContext('2d')!, px = sg.createImageData(field.w, field.h);
  for (let i = 0; i < field.metres.length; i++) { const [r, gr, b] = tint(field.metres[i]); px.data.set([r, gr, b, 255], i * 4); }
  sg.putImageData(px, 0, 0);
  g.save(); g.scale(k, k);
  g.shadowColor = '#5d74b8'; g.shadowBlur = size / 60; g.fillStyle = '#c4be86'; const land = new Path2D(base.land); g.fill(land); g.shadowBlur = 0;
  g.save(); g.clip(land); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, W, H); g.restore();
  g.fillStyle = g.strokeStyle = '#2f4b8f'; g.lineJoin = g.lineCap = 'round';
  g.fill(new Path2D(base.lakes));
  for (const r of base.rivers) { g.lineWidth = r.r === 1 ? 1.7 : r.r === 2 ? 1.1 : 0.7; g.stroke(new Path2D(r.d)); }
  g.restore();
  g.globalAlpha = 0.75; g.globalCompositeOperation = 'multiply'; g.drawImage(relief, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** The land as a surface with four sides, like a plaster model on a table. x runs east, z runs south, y is up. */
function solid(field: ReturnType<typeof heights>, step: number) {
  const nx = Math.floor((field.w - 1) / step) + 1, nz = Math.floor((field.h - 1) / step) + 1;
  const pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
  for (let j = 0, p = 0; j < nz; j++) for (let i = 0; i < nx; i++, p++) {
    const u = i / (nx - 1), v = j / (nz - 1);
    pos[p * 3] = (u - 0.5) * W; pos[p * 3 + 1] = high(field, u, v); pos[p * 3 + 2] = (v - 0.5) * H;
    uv[p * 2] = u; uv[p * 2 + 1] = 1 - v;
  }
  for (let j = 0, q = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.set([a, c, b, b, c, d], q); q += 6; }
  const top = new BufferGeometry(); top.setAttribute('position', new BufferAttribute(pos, 3)); top.setAttribute('uv', new BufferAttribute(uv, 2)); top.setIndex(new BufferAttribute(idx, 1)); top.computeVertexNormals();
  // the sides
  const rim: number[] = [];
  for (let i = 0; i < nx; i++) rim.push(i); for (let j = 1; j < nz; j++) rim.push(j * nx + nx - 1); for (let i = nx - 2; i >= 0; i--) rim.push((nz - 1) * nx + i); for (let j = nz - 2; j >= 0; j--) rim.push(j * nx);
  const sp: number[] = [], si: number[] = [];
  rim.forEach((r, k) => { sp.push(pos[r * 3], pos[r * 3 + 1], pos[r * 3 + 2], pos[r * 3], -14, pos[r * 3 + 2]); if (k) { const a = (k - 1) * 2; si.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
  const side = new BufferGeometry(); side.setAttribute('position', new BufferAttribute(new Float32Array(sp), 3)); side.setIndex(si); side.computeVertexNormals();
  return { top, side };
}
function high(f: ReturnType<typeof heights>, u: number, v: number) {
  const x = Math.min(Math.max(u, 0), 1) * (f.w - 1), y = Math.min(Math.max(v, 0), 1) * (f.h - 1), i = Math.min(Math.floor(x), f.w - 2), j = Math.min(Math.floor(y), f.h - 2), a = x - i, b = y - j, at = (p: number, q: number) => f.metres[q * f.w + p];
  return (((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b) / 1000 / KM) * TALL;
}

export async function start(stage: HTMLElement) {
  const data = JSON.parse(document.getElementById('land-data')!.textContent!) as LandData;
  const small = innerWidth < 900 || (navigator.hardwareConcurrency ?? 8) < 4, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [hi, relief, base] = await Promise.all([picture('/atlas/height-640.png'), picture('/atlas/relief-1200.webp'), fetch('/atlas/base.json').then((r) => r.json() as Promise<Base>)]);
  const field = heights(hi), renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  const scene = new Scene(), camera = new PerspectiveCamera(34, 1, 5, 4000);
  const { top, side } = solid(field, small ? 2 : 1);
  scene.add(new Mesh(top, new MeshLambertMaterial({ map: paint(field, base, relief, small ? 1400 : 2048) })), new Mesh(side, new MeshLambertMaterial({ color: '#8a6a3c' })));
  const sun = new DirectionalLight('#fff3dd', 2.5); sun.position.set(-600, 520, -380);
  scene.add(sun, new AmbientLight('#c9d2f5', 1.5));

  const canvas = renderer.domElement; canvas.setAttribute('aria-label', 'Relief model of the subcontinent. Drag to turn it.'); canvas.setAttribute('role', 'img');
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: !calm, dampingFactor: 0.08, maxPolarAngle: 1.42, minPolarAngle: 0.12, minDistance: 90, maxDistance: 1700 });
  canvas.style.touchAction = 'pan-y';

  // labels
  const holder = stage.querySelector<HTMLElement>('[data-tags]')!, tags = new Map(data.labels.map((l) => {
    const el = document.createElement('span'); el.textContent = l.name; el.className = `tag3 tag3-${l.kind}`; holder.append(el);
    const u = l.at[0] / W, v = l.at[1] / H;
    return [l.id, { el, wide: 0, centred: ['range', 'region', 'sea', 'river'].includes(l.kind), p: new Vector3((u - 0.5) * W, high(field, u, v) + 1.5, (v - 0.5) * H) }];
  }));

  let view = data.views[0], ticking = false, flight: { t0: number; a: number[]; b: number[] } | undefined;
  const want = (v: LandData['views'][number]) => {
    const u = v.look[0] / W, w = v.look[1] / H;
    // a narrow stage needs more distance to show the same width of land
    const far = v.far * Math.max(1, 1.25 / camera.aspect);
    return [(u - 0.5) * W, high(field, u, w), (w - 0.5) * H, far, v.from, v.high];
  };
  const now = () => { const d = camera.position.clone().sub(controls.target), r = d.length(); return [controls.target.x, controls.target.y, controls.target.z, r, ((Math.atan2(d.x, -d.z) * 180) / Math.PI + 360) % 360, (Math.asin(d.y / r) * 180) / Math.PI]; };
  const pose = ([x, y, z, r, from, up]: number[]) => { const a = (from * Math.PI) / 180, e = (up * Math.PI) / 180; controls.target.set(x, y, z); camera.position.set(x + r * Math.cos(e) * Math.sin(a), y + r * Math.sin(e), z - r * Math.cos(e) * Math.cos(a)); camera.lookAt(controls.target); };
  const v3 = new Vector3();
  const draw = (t: number) => {
    ticking = false;
    if (flight) {
      const k = Math.min((t - flight.t0) / 1500, 1), s = k * k * (3 - 2 * k);
      pose(flight.a.map((a, i) => { let d = flight!.b[i] - a; if (i === 4) d = ((d + 540) % 360) - 180; return a + d * s; }));
      if (k === 1) flight = undefined;
    }
    const moving = controls.update();
    renderer.render(scene, camera);
    const w = stage.clientWidth, h = stage.clientHeight, edge = small ? -0.94 : -0.78; // the left edge fades into the page
    for (const [id, tag] of tags) {
      const on = view.labels.includes(id) && !flight;
      v3.copy(tag.p).project(camera);
      tag.wide ||= tag.el.offsetWidth;
      const x = ((v3.x + 1) / 2) * w, room = tag.centred ? x - tag.wide / 2 > 4 && x + tag.wide / 2 < w - 4 : x + tag.wide < w - 8;
      tag.el.classList.toggle('on', on && room && v3.z < 1 && v3.x > edge && Math.abs(v3.y) < 0.9);
      tag.el.style.transform = `translate(${x}px, ${((1 - v3.y) / 2) * h}px)`;
    }
    if (flight || moving) ask();
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
  const go = (id: string) => {
    const v = data.views.find((x) => x.id === id); if (!v) return;
    view = v;
    if (calm) { pose(want(v)); } else flight = { t0: performance.now(), a: now(), b: want(v) };
    ask();
  };
  const fit = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); if (!flight) pose(want(view)); ask(); };
  new ResizeObserver(fit).observe(stage);
  controls.addEventListener('change', ask);
  controls.addEventListener('start', () => { flight = undefined; });
  for (const b of stage.querySelectorAll<HTMLButtonElement>('[data-zoom]')) b.addEventListener('click', () => { const n = now(); n[3] = Math.min(Math.max(n[3] * Number(b.dataset.zoom), 90), 1700); flight = { t0: performance.now() - (calm ? 1500 : 900), a: now(), b: n }; ask(); });
  fit(); pose(want(view));
  stage.prepend(canvas); stage.classList.add('is-live');
  const io = new IntersectionObserver((l) => { for (const x of l) if (x.isIntersecting) go((x.target as HTMLElement).dataset.viewAt!); }, { rootMargin: innerWidth > 900 ? '-45% 0px -45% 0px' : '-62% 0px -28% 0px' });
  for (const s of document.querySelectorAll('[data-view-at]')) io.observe(s);
}
