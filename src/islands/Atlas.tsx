/** The atlas and its Time Machine: outlines, places, routes and events for any year from 10,000 BCE to 1950. */
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as KeyEvent, PointerEvent as PtrEvent } from 'react';
import { select } from 'd3-selection';
import { zoom, zoomIdentity } from 'd3-zoom';
import type { ZoomBehavior } from 'd3-zoom';
import type { AtlasData, Layer, PolityInfo, Route, Spot } from '../lib/atlas.ts';
import { at, EXTENT_KINDS, pigment } from '../lib/atlasdata.ts';
import type { Extent, ExtentFile, ExtentKind } from '../lib/atlasdata.ts';
import { year as fmt } from '../lib/dates.ts';
import { FIRST, LAST, step, toPos, toYear } from '../lib/timescale.ts';

interface Base { w: number; h: number; land: string; lakes: string; rivers: { n: string; r: number; d: string }[] }
interface Props { base: string; layers: Record<Layer, string>; mapsHref: string }
type Pick = { type: 'state'; id: string } | { type: 'spot'; id: string } | { type: 'route'; id: string } | null;

const W = 1000, H = 965;
const HOME: [number, number, number, number] = [165, 88, 835, 930];
/** The base map ends somewhere; its four edges fade into the sea colour instead of being cut. */
const EDGES: [id: string, x: number, y: number][] = [['l', -1, 0], ['r', 1, 0], ['t', 0, -1], ['b', 0, 1]], EDGE = 110;
/** Decided once, so that a phone fetches only the small relief picture (the page preloads it by the same rule). */
const NARROW = typeof matchMedia === 'function' && matchMedia('(max-width: 699px)').matches;
const START: Layer[] = ['states', 'capitals', 'cities', 'events', 'rivers', 'relief'];
const POINT_LAYERS: Layer[] = ['cities', 'sites', 'sacred', 'monuments', 'events', 'texts'];

/** An event stays on the map for a while after it happened; a place stays from its first date on. */
const alive = (s: Spot, y: number) => (s.l === 'events' ? s.a !== undefined && y >= s.a && y <= Math.max(s.b ?? s.a, s.a + 12) : s.a === undefined || s.a <= y);

const Land = memo(function Land({ base, relief, rivers, small }: { base: Base; relief: boolean; rivers: boolean; small: boolean }) {
  return (
    <>
      <path d={base.land} className="a-land" />
      {relief && <image href={`/atlas/relief-${small ? 1200 : 2600}.webp`} x="0" y="0" width={base.w} height={base.h} className="a-relief" preserveAspectRatio="none" />}
      <path d={base.lakes} className="a-lake" />
      {rivers && base.rivers.map((r, i) => <path key={i} d={r.d} className={`a-river r${r.r}`} />)}
      <path d={base.land} className="a-coast" />
    </>
  );
});

const Shape = memo(function Shape({ x, on, dim, onPick, onTip }: { x: Extent; on: boolean; dim: boolean; onPick: (id: string) => void; onTip: (t: string | null, e?: PtrEvent) => void }) {
  const c = pigment(x.e), kind = EXTENT_KINDS[x.k].label;
  return (
    <g className={`a-x k-${x.k}${on ? ' is-on' : ''}${dim ? ' is-dim' : ''}`} style={{ '--c': c } as CSSProperties}
      onClick={x.e ? () => onPick(x.e) : undefined} onPointerMove={(e) => onTip(`${x.n}|${x.e ? kind : 'Neighbouring state'}`, e)} onPointerLeave={() => onTip(null)}>
      <path d={x.d} className="a-fill" />
      {(x.k === 'subordinate' || x.k === 'contested' || x.k === 'influence') && <path d={x.d} fill={`url(#p-${x.k})`} />}
      <path d={x.d} className="a-line" />
    </g>
  );
});

type Box = [number, number, number, number];
interface Name { id: string; x: number; y: number; w: number; h: number; big?: boolean }
/** Greedy placement: the most important names first, each tried in a few positions, and nothing on top of anything else. */
function place(items: Name[], icons: { x: number; y: number }[], scale: number) {
  const taken: Box[] = icons.map((i) => [i.x * scale - 6, i.y * scale - 6, i.x * scale + 6, i.y * scale + 6]);
  const out = new Map<string, [number, number]>();
  for (const i of items) {
    const cx = i.x * scale, cy = i.y * scale, side = 9 + i.w / 2;
    const tries: [number, number][] = i.big ? [[0, 0], [0, i.h], [0, -i.h], [0, i.h * 1.9], [0, -i.h * 1.9], [i.w * 0.3, 0], [-i.w * 0.3, 0]] : [[side, 0], [-side, 0], [0, 15], [0, -15]];
    for (const [dx, dy] of tries) {
      const b: Box = [cx + dx - i.w / 2, cy + dy - i.h / 2, cx + dx + i.w / 2, cy + dy + i.h / 2];
      if (taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1])) continue;
      taken.push(b); out.set(i.id, [dx, dy]);
      break;
    }
  }
  return out;
}

export default function Atlas({ base: prefix, layers: names, mapsHref }: Props) {
  const [data, setData] = useState<{ base: Base; ex: ExtentFile; at: AtlasData } | null>(null);
  const [failed, setFailed] = useState(false);
  const [year, setYear] = useState(-250);
  const [layers, setLayers] = useState<Set<Layer>>(() => new Set(START));
  const [pick, setPick] = useState<Pick>(null);
  const [region, setRegion] = useState('');
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState<'layers' | 'panel' | null>(null);
  const [k, setK] = useState(1);
  const [tip, setTip] = useState<{ a: string; b: string; x: number; y: number } | null>(null);
  const [size, setSize] = useState<[number, number]>([1000, 700]);
  const [query, setQuery] = useState('');
  const svg = useRef<SVGSVGElement>(null), world = useRef<SVGGElement>(null), stage = useRef<HTMLDivElement>(null);
  const zoomer = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const still = useRef(false), ready = useRef(false);

  // --- data and address -------------------------------------------------------------------------------------------
  useEffect(() => {
    still.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const get = (u: string) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
    Promise.all([get('/atlas/base.json'), get('/atlas/extents.json'), get(`${prefix}/data/atlas.json`)]).then(([base, ex, at]: [Base, ExtentFile, AtlasData]) => {
      const q = new URLSearchParams(location.search), y = Number(q.get('year'));
      const state = q.get('state'), spot = q.get('at');
      if (q.get('year') && Number.isFinite(y) && y) setYear(Math.min(Math.max(Math.round(y), FIRST), LAST));
      if (q.get('layers')) setLayers(new Set(q.get('layers')!.split('.') as Layer[]));
      if (state && at.polities[state]) {
        setPick({ type: 'state', id: state });
        if (!q.get('year')) { const mine = ex.extents.filter((x) => x.e === state).sort((a, b) => b.s - a.s)[0]; if (mine) setYear(mine.a); }
      } else if (spot) {
        const s = at.spots.find((x) => x.id === spot);
        if (s) { setPick({ type: 'spot', id: spot }); setLayers((l) => new Set([...l, s.l])); if (!q.get('year') && s.a !== undefined) setYear(Math.min(Math.max(s.a, FIRST), LAST)); }
      }
      setData({ base, ex, at });
    }).catch(() => setFailed(true));
  }, [prefix]);

  useEffect(() => {
    if (!data) return;
    const id = setTimeout(() => {
      const q = new URLSearchParams({ year: String(year) });
      if (pick?.type === 'state') q.set('state', pick.id); else if (pick?.type === 'spot') q.set('at', pick.id);
      const now = [...layers].sort().join('.');
      if (now !== [...START].sort().join('.')) q.set('layers', now);
      history.replaceState(null, '', `?${q}`);
    }, 250);
    return () => clearTimeout(id);
  }, [year, pick, layers, data]);

  // --- pan and zoom -----------------------------------------------------------------------------------------------
  const fit = useCallback((b: [number, number, number, number], ms = 700) => {
    if (!svg.current || !zoomer.current) return;
    const [w, h] = [svg.current.clientWidth, svg.current.clientHeight];
    const s = Math.min(Math.max(Math.min(w / (b[2] - b[0]), h / (b[3] - b[1])), w / 1500), 14);
    const t = zoomIdentity.translate(w / 2 - ((b[0] + b[2]) / 2) * s, h / 2 - ((b[1] + b[3]) / 2) * s).scale(s);
    const sel = select(svg.current);
    if (ms && !still.current) (sel as unknown as { call: (f: unknown, z: unknown, d: number) => void }).call(glide, t, ms);
    else sel.call(zoomer.current.transform, t);
  }, []);
  const raf = useRef(0);
  function glide(sel: { node: () => SVGSVGElement | null }, target: typeof zoomIdentity, ms: number) {
    cancelAnimationFrame(raf.current);
    const el = sel.node()! as SVGSVGElement & { __zoom: typeof zoomIdentity }, from = el.__zoom, t0 = performance.now();
    const w = el.clientWidth / 2, h = el.clientHeight / 2;
    const c0 = from.invert([w, h]), c1 = target.invert([w, h]);
    const tick = (now: number) => {
      const p = Math.min((now - t0) / ms, 1), e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      const s = Math.exp(Math.log(from.k) + (Math.log(target.k) - Math.log(from.k)) * e), x = c0[0] + (c1[0] - c0[0]) * e, y = c0[1] + (c1[1] - c0[1]) * e;
      select(el as SVGSVGElement).call(zoomer.current!.transform, zoomIdentity.translate(w - x * s, h - y * s).scale(s));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }
  useEffect(() => {
    if (!data || !svg.current) return;
    const el = svg.current;
    const z = zoom<SVGSVGElement, unknown>().scaleExtent([0.4, 16]).translateExtent([[-60, -60], [W + 60, H + 60]])
      .on('zoom', (e) => {
        world.current!.setAttribute('transform', e.transform.toString());
        world.current!.style.setProperty('--k', String(e.transform.k));
        setK(Math.round(Math.log2(e.transform.k) * 3) / 3);
        setTip(null);
      });
    zoomer.current = z;
    select(el).call(z).on('dblclick.zoom', null);
    const measure = () => setSize([el.clientWidth, el.clientHeight]);
    const watch = new ResizeObserver(measure);
    watch.observe(el); measure();
    if (!ready.current) {
      ready.current = true;
      const s = pick?.type === 'spot' && data.at.spots.find((x) => x.id === pick.id);
      if (s) fit([s.x - 90, s.y - 90, s.x + 90, s.y + 90], 0); else fit(HOME, 0);
    }
    return () => watch.disconnect();
  }, [data, fit]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- what is on the map -----------------------------------------------------------------------------------------
  const scale = 2 ** k;
  const drawn = useMemo(() => (data ? at(data.ex.extents, year).sort((a, b) => Number(!!a.e) - Number(!!b.e) || b.s - a.s) : []), [data, year]);
  const spots = useMemo(() => {
    if (!data) return [];
    return data.at.spots.filter((s) => (pick?.type === 'spot' && pick.id === s.id) || (layers.has(s.l) && alive(s, year) && (!region || s.r.includes(region) || !s.r.length)));
  }, [data, year, layers, region, pick]);
  const capitals = useMemo(() => {
    if (!data || !layers.has('capitals')) return [];
    const out = new Map<string, { n: string; x: number; y: number; of: string[] }>();
    for (const x of new Set(drawn.map((d) => d.e).filter(Boolean))) for (const [n, cx, cy, a, b] of data.at.polities[x]?.capitals ?? []) if (a <= year && b >= year) {
      const key = `${cx},${cy}`; (out.get(key) ?? out.set(key, { n, x: cx, y: cy, of: [] }).get(key)!).of.push(x);
    }
    return [...out.values()];
  }, [data, drawn, year, layers]);
  const routes = useMemo(() => (data && layers.has('routes') ? data.at.routes.filter((r) => r.a <= year && r.b >= year) : []), [data, layers, year]);
  const age = data?.at.ages.find((a) => year >= a.a && year < a.b) ?? data?.at.ages.at(-1);
  const moment = data?.at.moments.find((m) => m.year === year);
  /** The names on the map in this year. An article often covers more than one state, or more than one age of it. */
  const shownAs = useMemo(() => { const by: Record<string, Set<string>> = {}; for (const x of drawn) if (x.e) (by[x.e] ??= new Set()).add(x.n); return Object.fromEntries(Object.entries(by).filter(([, n]) => n.size < 4).map(([e, n]) => [e, [...n].sort().join(', ')])); }, [drawn]);
  const states = useMemo(() => [...new Map([...drawn].reverse().filter((x) => x.e && data?.at.polities[x.e]).map((x) => [x.e, x])).values()].reverse(), [drawn, data]);

  // names: states by the size of their land, then capitals, then the rest by weight
  const type = (x: Extent) => Math.min(Math.max(x.w * scale * 0.085, 11.5), size[0] < 700 ? 19 : 27);
  const { labels, dots } = useMemo(() => {
    const big = layers.has('states') ? drawn.map((x, i) => ({ x, i, f: type(x) })).filter(({ x, f }) => x.n.length * f * 0.5 < Math.max(x.w * scale * 1.12, pick?.type === 'state' && pick.id === x.e ? 1e9 : 0)) : [];
    const seen = new Set<string>();
    const states = big.filter(({ x }) => { const key = `${x.e}|${x.n}`; if (seen.has(key)) return false; seen.add(key); return true; }).sort((a, b) => Number(b.x.e === pick?.id) - Number(a.x.e === pick?.id) || Number(!!b.x.e) - Number(!!a.x.e) || b.x.s - a.x.s);
    const list = [
      ...states.map(({ x, i, f }) => ({ id: `x${i}`, x: x.c[0], y: x.c[1], w: x.n.length * f * 0.54 + 4, h: f * 1.02, big: true })),
      ...capitals.map((c, i) => ({ id: `c${i}`, x: c.x, y: c.y, w: c.n.length * 7 + 4, h: 15 })),
      ...[...spots].sort((a, b) => Number(b.id === pick?.id) - Number(a.id === pick?.id) || a.w - b.w).filter((s) => s.w < 3 || scale > 2.4 || s.id === pick?.id).map((s) => ({ id: s.id, x: s.x, y: s.y, w: short(s).length * 6.4 + 4, h: 14 })),
    ];
    const ok = place(list, [...capitals, ...spots], scale);
    return { labels: states.filter(({ i }) => ok.has(`x${i}`)), dots: ok };
  }, [drawn, capitals, spots, scale, layers, pick, size]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- time -------------------------------------------------------------------------------------------------------
  useEffect(() => {
    if (!playing) return;
    let pos = toPos(year) >= 999 ? 80 : toPos(year);
    const id = setInterval(() => { pos += 1.4; if (pos >= 1000) { pos = 1000; setPlaying(false); } setYear(toYear(pos)); }, 90);
    return () => clearInterval(id);
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (y: number) => { setPlaying(false); setYear(y); };
  const onSlide = (e: KeyEvent) => {
    const by: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 25, PageDown: -25 };
    if (e.key in by) { e.preventDefault(); go(step(year, by[e.key] * (e.shiftKey ? 10 : 1))); }
  };
  const onMapKey = (e: KeyEvent) => {
    if (!svg.current || !zoomer.current) return;
    const s = select(svg.current), z = zoomer.current, d = 80;
    if (e.key === '+' || e.key === '=') s.call(z.scaleBy, 1.5); else if (e.key === '-') s.call(z.scaleBy, 1 / 1.5);
    else if (e.key === 'ArrowLeft') s.call(z.translateBy, d / 2 ** k, 0); else if (e.key === 'ArrowRight') s.call(z.translateBy, -d / 2 ** k, 0);
    else if (e.key === 'ArrowUp') s.call(z.translateBy, 0, d / 2 ** k); else if (e.key === 'ArrowDown') s.call(z.translateBy, 0, -d / 2 ** k);
    else if (e.key === 'Escape') setPick(null); else return;
    e.preventDefault();
  };

  // --- picking ---------------------------------------------------------------------------------------------------
  const pickState = useCallback((id: string) => { setPick({ type: 'state', id }); setOpen('panel'); }, []);
  const onTip = useCallback((t: string | null, e?: PtrEvent) => {
    if (!t || !e || e.pointerType === 'touch') return setTip(null);
    const r = stage.current!.getBoundingClientRect(), [a, b] = t.split('|');
    setTip({ a, b: b ?? '', x: e.clientX - r.left, y: e.clientY - r.top });
  }, []);
  /** Jump to a state from the search box: a year inside its life, and a frame around it. */
  const visit = (id: string) => {
    const mine = data!.ex.extents.filter((x) => x.e === id).sort((a, b) => b.s - a.s);
    if (mine.length && !at(mine, year).length) go(mine[0].a);
    setLayers((l) => new Set([...l, 'states'])); setPick({ type: 'state', id }); setOpen('panel');
  };
  const visitSpot = (s: Spot) => {
    if (!alive(s, year) && s.a !== undefined) go(Math.min(Math.max(s.a, FIRST), LAST));
    setLayers((l) => new Set([...l, s.l])); setPick({ type: 'spot', id: s.id }); setOpen('panel');
    fit([s.x - 110, s.y - 110, s.x + 110, s.y + 110]);
  };
  const search = (v: string) => {
    setQuery(v);
    const s = data!.at.spots.find((x) => x.t === v), p = Object.entries(data!.at.polities).find(([, x]) => x.t === v);
    if (p && data!.ex.extents.some((x) => x.e === p[0])) { visit(p[0]); setQuery(''); } else if (s) { visitSpot(s); setQuery(''); }
  };
  const toggle = (l: Layer) => setLayers((s) => { const n = new Set(s); if (!n.delete(l)) n.add(l); return n; });

  if (failed) return <p className="a-msg">The map data could not be loaded. Check your connection and reload the page. The <a href={`${prefix}/states/`}>list of states</a> works without it.</p>;
  const count = (l: Layer) => (data ? (l === 'states' ? states.length : l === 'capitals' ? capitals.length : l === 'routes' ? data.at.routes.filter((r) => r.a <= year && r.b >= year).length : POINT_LAYERS.includes(l) ? data.at.spots.filter((s) => s.l === l && alive(s, year)).length : undefined) : undefined);
  const kinds = [...new Set(drawn.map((x) => x.k))];

  return (
    <div className={`atlas${open ? ` show-${open}` : ''}`} data-age={age?.id}>
      <div className="a-stage" ref={stage}>
        <svg ref={svg} className="a-map" tabIndex={0} role="application" aria-label={`Map of the Indian subcontinent, ${fmt(year)}. Arrow keys move it, plus and minus zoom. The list beside it names everything shown.`} onKeyDown={onMapKey}
          onClick={(e) => { if (e.target === svg.current) setPick(null); }}>
          <defs>
            <pattern id="p-subordinate" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" className="a-hatch" strokeWidth="2.6" /></pattern>
            <pattern id="p-contested" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8M0 0H8" className="a-hatch" strokeWidth="1.6" /></pattern>
            <pattern id="p-influence" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.3" className="a-dotfill" /></pattern>
            {EDGES.map(([id, x, y]) => <linearGradient key={id} id={`e-${id}`} x1={x ? (x > 0 ? 1 : 0) : 0} x2={x ? (x > 0 ? 0 : 1) : 0} y1={y ? (y > 0 ? 1 : 0) : 0} y2={y ? (y > 0 ? 0 : 1) : 0}><stop offset="0.16" className="a-edge" /><stop offset="1" className="a-edge" stopOpacity="0" /></linearGradient>)}
          </defs>
          <g ref={world}>
            {data && <Land base={data.base} relief={layers.has('relief')} rivers={layers.has('rivers')} small={NARROW} />}
            {layers.has('states') && drawn.map((x) => <Shape key={`${x.e}${x.n}${x.a}${x.s}`} x={x} on={pick?.type === 'state' && pick.id === x.e} dim={pick?.type === 'state' && pick.id !== x.e} onPick={pickState} onTip={onTip} />)}
            <g className="a-edges">{EDGES.map(([id, x, y]) => <rect key={id} fill={`url(#e-${id})`} x={x > 0 ? W - EDGE + 16 : -16} y={y > 0 ? H - EDGE + 16 : -16} width={x ? EDGE : W + 32} height={y ? EDGE : H + 32} />)}</g>
            {routes.map((r) => <RouteLine key={r.id} r={r} on={pick?.type === 'route' && pick.id === r.id} scale={scale} onPick={() => { setPick({ type: 'route', id: r.id }); setOpen('panel'); }} onTip={onTip} />)}
            {labels.map(({ x, f, i }) => <text key={`${x.e}${x.n}`} x={dots.get(`x${i}`)![0]} y={dots.get(`x${i}`)![1]} className={`a-name${x.e ? '' : ' is-far'}${pick?.type === 'state' && pick.id !== x.e ? ' is-dim' : ''}`} style={{ '--x': `${x.c[0]}px`, '--y': `${x.c[1]}px`, fontSize: f } as CSSProperties}>{x.n}</text>)}
            {spots.map((s) => <Mark key={s.id} s={s} on={pick?.id === s.id} label={dots.get(s.id)?.join() ?? ''} onPick={() => { setPick({ type: 'spot', id: s.id }); setOpen('panel'); }} onTip={onTip} />)}
            {capitals.map((c, i) => (
              <g key={`${c.x},${c.y}`} className="a-cap" style={{ '--x': `${c.x}px`, '--y': `${c.y}px` } as CSSProperties} onClick={() => pickState(c.of[0])} onPointerMove={(e) => onTip(`${c.n}|Capital: ${c.of.map((o) => data!.at.polities[o].t).join(', ')}`, e)} onPointerLeave={() => onTip(null)}>
                <path d="M0-7 1.9-2.4 6.8-2.1 3 1 4.2 5.8 0 3.2-4.2 5.8-3 1-6.8-2.1-1.9-2.4Z" />
                {dots.has(`c${i}`) && <text x={dots.get(`c${i}`)![0]} y={dots.get(`c${i}`)![1]}>{c.n}</text>}
              </g>
            ))}
          </g>
        </svg>
        {!data && <p className="a-msg" role="status">Unrolling the map…</p>}
        {tip && <div className="a-tip" style={{ left: tip.x, top: tip.y }}><strong>{tip.a}</strong>{tip.b && <span>{tip.b}</span>}</div>}

        <div className="a-zoom">
          <button type="button" onClick={() => select(svg.current!).call(zoomer.current!.scaleBy, 1.6)} aria-label="Zoom in">+</button>
          <button type="button" onClick={() => select(svg.current!).call(zoomer.current!.scaleBy, 1 / 1.6)} aria-label="Zoom out">−</button>
          <button type="button" onClick={() => { setRegion(''); fit(HOME); }} aria-label="Show the whole subcontinent"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg></button>
        </div>
        <div className="a-switch">
          <button type="button" aria-expanded={open === 'layers'} onClick={() => setOpen(open === 'layers' ? null : 'layers')}>Layers</button>
          <button type="button" aria-expanded={open === 'panel'} onClick={() => setOpen(open === 'panel' ? null : 'panel')}>{pick ? 'Details' : 'List'}</button>
        </div>
        {moment && !pick && <div className="a-moment"><strong>{moment.title}</strong><p>{moment.text}</p></div>}
      </div>

      <aside className="a-layers" aria-label="What to show">
        <div className="a-find">
          <label>Find a state, place or event<input list="a-all" value={query} onChange={(e) => search(e.target.value)} placeholder="Vijayanagara, Nalanda…" /></label>
          <datalist id="a-all">{data && [...new Set([...Object.entries(data.at.polities).filter(([id]) => data.ex.extents.some((x) => x.e === id)).map(([, p]) => p.t), ...data.at.spots.map((s) => s.t)])].map((t) => <option key={t} value={t} />)}</datalist>
          <label>Region<select value={region} onChange={(e) => { setRegion(e.target.value); const r = data!.at.regions.find((x) => x.id === e.target.value); fit(r ? r.box : HOME); }}><option value="">Whole subcontinent</option>{data?.at.regions.map((r) => <option key={r.id} value={r.id}>{r.t}</option>)}</select></label>
        </div>
        <fieldset>
          <legend>Layers</legend>
          {(Object.keys(names) as Layer[]).map((l) => <label key={l} className="a-check"><input type="checkbox" checked={layers.has(l)} onChange={() => toggle(l)} /><Glyph l={l} /><span>{names[l]}</span>{count(l) !== undefined && <small>{count(l)}</small>}</label>)}
        </fieldset>
        <div className="a-legend">
          <h2>How to read the outlines</h2>
          <ul>{(Object.keys(EXTENT_KINDS) as ExtentKind[]).filter((x) => kinds.includes(x) || ['documented', 'approximate', 'reconstruction'].includes(x)).map((x) => <li key={x}><svg viewBox="0 0 34 20" className={`a-x k-${x}`} aria-hidden="true"><rect x="2" y="2" width="30" height="16" className="a-fill" />{['subordinate', 'contested', 'influence'].includes(x) && <rect x="2" y="2" width="30" height="16" fill={`url(#p-${x})`} />}<rect x="2" y="2" width="30" height="16" className="a-line" /></svg><div><strong>{EXTENT_KINDS[x].label}</strong><span>{EXTENT_KINDS[x].note}</span></div></li>)}</ul>
          <p>No old border is exact. <a href={mapsHref}>How the maps were made</a></p>
        </div>
      </aside>

      <aside className="a-panel" aria-label="Details" aria-live="polite">
        {data && (pick?.type === 'state' && data.at.polities[pick.id] ? <State p={data.at.polities[pick.id]} year={year} parts={drawn.filter((x) => x.e === pick.id)} life={data.ex.extents.filter((x) => x.e === pick.id)} notes={data.ex.notes} go={go} close={() => setPick(null)} />
          : pick?.type === 'spot' ? <Place s={data.at.spots.find((s) => s.id === pick.id)!} close={() => setPick(null)} />
          : pick?.type === 'route' ? <RouteCard r={data.at.routes.find((r) => r.id === pick.id)!} close={() => setPick(null)} />
          : <Now year={year} states={states} shownAs={shownAs} polities={data.at.polities} spots={spots} routes={routes} names={names} pick={pickState} pickSpot={(s) => setPick({ type: 'spot', id: s.id })} pickRoute={(id) => setPick({ type: 'route', id })} />)}
      </aside>

      <div className="a-time" role="group" aria-label="Time Machine">
        <button type="button" className="a-play" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play through the centuries'}>{playing ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15L19.5 12z" /></svg>}</button>
        <div className="a-year">
          <button type="button" onClick={() => go(step(year, year < -600 ? -100 : -10))} aria-label="Earlier">‹</button>
          <output htmlFor="a-slider"><strong>{year < 0 ? Math.abs(year).toLocaleString('en-GB', { useGrouping: year <= -10000 }) : year}</strong> <span>{year < 0 ? 'BCE' : 'CE'}</span></output>
          <button type="button" onClick={() => go(step(year, year < -600 ? 100 : 10))} aria-label="Later">›</button>
        </div>
        <div className="a-track">
          <div className="a-ages">{data?.at.ages.map((a) => { const x0 = toPos(a.a), x1 = toPos(a.b); return <button key={a.id} type="button" data-age={a.id} aria-pressed={age?.id === a.id} style={{ left: `${x0 / 10}%`, width: `${(x1 - x0) / 10}%` }} onClick={() => go(a.a < -9000 ? -10000 : Math.round((a.a + a.b) / 2) || 1)} title={a.t}><span>{a.n}</span></button>; })}</div>
          <input id="a-slider" type="range" min="0" max="1000" step="0.5" value={toPos(year)} onChange={(e) => go(toYear(Number(e.target.value)))} onKeyDown={onSlide} aria-label="Year" aria-valuetext={`${fmt(year)}, ${age?.t ?? ''}`} />
          <div className="a-ticks" aria-hidden="true">{[-3300, -1900, -600, 1, 300, 600, 900, 1200, 1526, 1757, 1858, 1947].map((y) => <span key={y} style={{ left: `${toPos(y) / 10}%` }}>{y < 0 ? `${-y} BCE` : y === 1 ? '1 CE' : y}</span>)}</div>
        </div>
        <label className="a-jump"><span className="sr">Jump to a moment</span><select value={moment ? year : ''} onChange={(e) => { if (e.target.value) { setPick(null); go(Number(e.target.value)); } }}><option value="">Jump to a moment</option>{data?.at.moments.map((m) => <option key={m.year} value={m.year}>{fmt(m.year)}: {m.title}</option>)}</select></label>
      </div>
    </div>
  );
}

const short = (s: Spot) => (s.id.startsWith('edict-') ? s.n! : s.t.replace(/^The (Battle|Siege) of /, '').replace(/^The /, ''));

function Glyph({ l }: { l: Layer }) {
  if (l === 'capitals') return <svg viewBox="-9 -9 18 18" aria-hidden="true" className="a-cap"><path d="M0-7 1.9-2.4 6.8-2.1 3 1 4.2 5.8 0 3.2-4.2 5.8-3 1-6.8-2.1-1.9-2.4Z" /></svg>;
  if (l === 'states' || l === 'rivers' || l === 'relief' || l === 'routes') return <svg viewBox="-9 -9 18 18" aria-hidden="true" className={`g-${l}`}>{l === 'states' ? <path d="M-7-3 0-7 7-2 4 6-5 5Z" /> : l === 'rivers' ? <path d="M-8-5C-2-6-3 0 1 0S3 6 8 5" /> : l === 'relief' ? <path d="M-8 5-3-4 1 2 4-2 8 5Z" /> : <path d="M-8 4C-3-6 3 6 8-4" />}</svg>;
  return <svg viewBox="-9 -9 18 18" aria-hidden="true" className={`a-mark m-${l}`}><Sign l={l} /></svg>;
}
/** A different shape for each layer, so that colour is not the only signal. */
function Sign({ l }: { l: Layer }) {
  switch (l) {
    case 'cities': return <circle r="4.2" />;
    case 'sites': return <path d="M0-5.6 5.4 4H-5.4Z" />;
    case 'sacred': return <path d="M-5.2 4.4V0A5.2 5.2 0 0 1 5.2 0V4.4Z" />;
    case 'monuments': return <path d="M-4.6-4.6H4.6V4.6H-4.6Z" />;
    case 'events': return <path d="M-4.6-4.6 4.6 4.6M4.6-4.6-4.6 4.6" className="is-line" />;
    default: return <path d="M0-5.8 5.8 0 0 5.8-5.8 0Z" />;
  }
}
const Mark = memo(function Mark({ s, on, label, onPick, onTip }: { s: Spot; on: boolean; label: string; onPick: () => void; onTip: (t: string | null, e?: PtrEvent) => void }) {
  return (
    <g className={`a-mark m-${s.l}${on ? ' is-on' : ''}`} style={{ '--x': `${s.x}px`, '--y': `${s.y}px` } as CSSProperties} onClick={onPick} onPointerMove={(e) => onTip(`${s.t}|${s.k}, ${s.d}`, e)} onPointerLeave={() => onTip(null)}>
      <circle r="11" className="a-hit" /><Sign l={s.l} />
      {label && <text x={label.split(',')[0]} y={label.split(',')[1]}>{short(s)}</text>}
    </g>
  );
}, (a, b) => a.s === b.s && a.on === b.on && a.label === b.label);

function RouteLine({ r, on, scale, onPick, onTip }: { r: Route; on: boolean; scale: number; onPick: () => void; onTip: (t: string | null, e?: PtrEvent) => void }) {
  return (
    <g className={`a-route is-${r.m}${on ? ' is-on' : ''}`} onClick={onPick} onPointerMove={(e) => onTip(`${r.t}|${r.m === 'sea' ? 'Sea route' : r.m === 'rail' ? 'Railway' : 'Road'}, schematic`, e)} onPointerLeave={() => onTip(null)}>
      <path d={r.d} className="a-hitline" /><path d={r.d} className="a-routeback" /><path d={r.d} className="a-routeline" />
      {(on || scale > 1.7) && r.stops.map(([n, x, y]) => <g key={n} className="a-stop" style={{ '--x': `${x}px`, '--y': `${y}px` } as CSSProperties}><circle r="2.6" /><text x="6" y="4">{n}</text></g>)}
    </g>
  );
}

const Close = ({ close }: { close: () => void }) => <button type="button" className="a-close" onClick={close} aria-label="Back to the list">✕</button>;

function State({ p, year, parts, life, notes, go, close }: { p: PolityInfo; year: number; parts: Extent[]; life: Extent[]; notes: Record<string, string>; go: (y: number) => void; close: () => void }) {
  const from = Math.min(...life.map((x) => x.a)), to = Math.max(...life.map((x) => x.b));
  const now = p.rulers.filter((r) => r.a !== undefined && r.a <= year && (r.b ?? r.a + 60) >= year);
  const peak = [...life].sort((a, b) => b.s - a.s)[0];
  const said = [...new Set(parts.map((x) => notes[`${x.e}|${x.n}`]).filter(Boolean))];
  return (
    <div className="a-card" style={{ '--c': p.c } as CSSProperties}>
      <Close close={close} />
      {p.i && <img src={p.i} alt="" />}
      <h2><a href={p.u}>{p.t}</a></h2>
      <p className="a-dates">{p.d}</p>
      <p>{p.s}</p>
      {!parts.length && <p className="a-note">Not on the map in {fmt(year)}. {life.length > 0 && <button type="button" onClick={() => go(peak.a)}>Go to {fmt(peak.a)}</button>}</p>}
      <dl>
        {p.seat && <div><dt>{p.seat.split(': ')[0]}</dt><dd>{p.seat.split(': ').slice(1).join(': ')}</dd></div>}
        {p.rulers.length > 0 && <div><dt>{now.length ? 'Living then' : 'Rulers with articles'}</dt><dd>{(now.length ? now : p.rulers).slice(0, 8).map((r, i) => <span key={r.u}>{i > 0 && ', '}<a href={r.u}>{r.t}</a></span>)}</dd></div>}
        {p.events.length > 0 && <div><dt>Events</dt><dd><ul>{p.events.slice(0, 7).map((e) => <li key={e.u}><a href={e.u}>{e.t}</a> {e.a !== undefined && <button type="button" onClick={() => go(e.a!)}>{e.d}</button>}</li>)}</ul></dd></div>}
        {parts.length > 0 && <div><dt>The outline</dt><dd>{[...new Set(parts.map((x) => x.n))].sort().join(', ')}. {[...new Set(parts.map((x) => x.k))].map((x) => <span key={x}><strong>{EXTENT_KINDS[x].label}.</strong> {EXTENT_KINDS[x].note} </span>)}{said.join(' ')}</dd></div>}
        {life.length > 0 && <div><dt>On the map</dt><dd>{fmt(from)} to {fmt(to)}</dd></div>}
      </dl>
      <p className="a-go"><a className="btn btn-main" href={p.u}>Read the article</a></p>
    </div>
  );
}
function Place({ s, close }: { s: Spot; close: () => void }) {
  return (
    <div className="a-card">
      <Close close={close} />
      {s.i && <img src={s.i} alt="" />}
      <h2><a href={s.u}>{s.t}</a></h2>
      <p className="a-dates">{s.k}, {s.d.replace(/^(About|From|Late|Early)/, (x) => x.toLowerCase())}</p>
      <p>{s.s}</p>
      <dl>{s.n && s.n !== s.t && <div><dt>Place</dt><dd>{s.n}</dd></div>}{s.c && <div><dt>On the map</dt><dd>{s.c}</dd></div>}</dl>
      <p className="a-go"><a className="btn btn-main" href={s.u}>Read the article</a></p>
    </div>
  );
}
function RouteCard({ r, close }: { r: Route; close: () => void }) {
  return (
    <div className="a-card">
      <Close close={close} />
      <h2>{r.t}</h2>
      <p className="a-dates">{fmt(r.a)} to {fmt(r.b)}</p>
      <p>{r.basis}</p>
      <dl><div><dt>Stops</dt><dd>{r.stops.map(([n]) => n).join(', ')}</dd></div><div><dt>The line</dt><dd>Schematic. It joins the places named, and does not trace a surveyed {r.m === 'sea' ? 'course' : 'road'}.</dd></div>{r.refs.length > 0 && <div><dt>Sources</dt><dd>{r.refs.map((x) => <span key={x} dangerouslySetInnerHTML={{ __html: `${x} ` }} />)}</dd></div>}</dl>
      {r.see && <p className="a-go"><a className="btn btn-main" href={r.see.u}>{r.see.t}</a></p>}
    </div>
  );
}
/** The same map as a list, for reading rather than looking. */
function Now({ year, states, shownAs, polities, spots, routes, names, pick, pickSpot, pickRoute }: { year: number; states: Extent[]; shownAs: Record<string, string>; polities: Record<string, PolityInfo>; spots: Spot[]; routes: Route[]; names: Record<Layer, string>; pick: (id: string) => void; pickSpot: (s: Spot) => void; pickRoute: (id: string) => void }) {
  return (
    <div className="a-now">
      <h2>On the map in {fmt(year)}</h2>
      {states.length > 0 ? <ul className="a-states">{states.map((x) => <li key={x.e}><button type="button" onClick={() => pick(x.e)}><i style={{ background: polities[x.e].c }} /><span>{shownAs[x.e] ?? polities[x.e].t.replace(/^The /, '')}</span><small>{EXTENT_KINDS[x.k].label.replace(' extent', '')}</small></button></li>)}</ul>
        : <p>No state is drawn for this year. {year < -600 ? 'Nobody has left us the name of a kingdom this early that can be placed on a map.' : ''}</p>}
      {routes.length > 0 && <details><summary>{names.routes} ({routes.length})</summary><ul>{routes.map((r) => <li key={r.id}><button type="button" onClick={() => pickRoute(r.id)}>{r.t}</button></li>)}</ul></details>}
      {POINT_LAYERS.map((l) => { const list = spots.filter((s) => s.l === l); return list.length ? <details key={l} open={l === 'events'}><summary>{names[l]} ({list.length})</summary><ul>{list.map((s) => <li key={s.id}><button type="button" onClick={() => pickSpot(s)}>{s.t}</button></li>)}</ul></details> : null; })}
    </div>
  );
}
