/** The web of connections: one entry in the middle, everything tied to it around it, and routes between any two. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { GROUPS, named, relLabel, route, ties } from '../lib/graph.ts';
import type { Group, GraphData, Node, Tie } from '../lib/graph.ts';
import Picker from './Picker.tsx';

interface Props { base: string; start: string; pairs: [string, string][] }
interface View { of: string; from: string; to: string }
interface Seat { n: number; x: number; y: number; left: boolean }
interface Block { rel: string; y: number; x: number; left: boolean; seats: Seat[] }

const ROW = 52, HEAD = 34, GAP = 14, CAP = 26, FILL = 18;

const read = (start: string): View => { const q = new URLSearchParams(location.search); return { of: q.get('of') ?? (q.get('from') ? '' : start), from: q.get('from') ?? '', to: q.get('to') ?? '' }; };

function Face({ n, size }: { n: Node; size: number }) {
  return <span className="g-face" data-age={n.a} style={{ width: size, height: size }}>{n.i ? <img src={n.i} alt="" width={size} height={size} loading="lazy" /> : <i aria-hidden="true">{n.t[0]}</i>}</span>;
}

/** Seats the neighbours down two arcs, right side first, keeping each kind of tie together under its name. */
function seat(groups: { rel: string; list: number[] }[], width: number): { blocks: Block[]; height: number } {
  const rows = groups.reduce((s, g) => s + HEAD + GAP + g.list.length * ROW, 0), half = rows / 2;
  const cols: { rel: string; list: number[] }[][] = [[], []];
  let used = 0;
  for (const g of groups) {
    const room = half - used, need = HEAD + GAP + g.list.length * ROW;
    if (cols[1].length || room < HEAD + ROW) cols[1].push(g);
    else if (need <= room + ROW) cols[0].push(g);
    else { const k = Math.max(1, Math.round((room - HEAD) / ROW)); cols[0].push({ rel: g.rel, list: g.list.slice(0, k) }); if (k < g.list.length) cols[1].push({ rel: g.rel, list: g.list.slice(k) }); }
    used += need;
  }
  const tall = (c: typeof cols[0]) => c.reduce((s, g) => s + HEAD + GAP + g.list.length * ROW, 0);
  const height = Math.max(600, Math.max(tall(cols[0]), tall(cols[1])) + 40), cx = width / 2, cy = height / 2, rx = Math.min(width * 0.235, 330), ry = height * 0.66;
  const bow = (y: number) => rx * Math.sqrt(Math.max(0.05, 1 - ((y - cy) / ry) ** 2));
  const blocks = cols.flatMap((c, side) => {
    let y = cy - tall(c) / 2 + GAP / 2;
    const s = side ? -1 : 1;
    return c.map((g) => {
      const top = y + HEAD / 2; y += HEAD;
      const seats = g.list.map((n) => { const at = y + ROW / 2; y += ROW; return { n, x: cx + s * bow(at), y: at, left: side === 1 }; });
      y += GAP;
      return { rel: g.rel, y: top, x: cx + s * bow(top), left: side === 1, seats };
    });
  });
  return { blocks, height };
}

export default function Graph({ base, start, pairs }: Props) {
  const [data, setData] = useState<GraphData | null>(null), [view, setView] = useState<View>(() => read(start));
  const [off, setOff] = useState<Group[]>([]), [all, setAll] = useState(false), [list, setList] = useState(false), [hot, setHot] = useState<number | null>(null), [trail, setTrail] = useState<string[]>([]);
  const [two, setTwo] = useState(() => new URLSearchParams(location.search).has('from'));
  const stage = useRef<HTMLDivElement>(null), [width, setWidth] = useState(1200), say = useRef<HTMLParagraphElement>(null);

  useEffect(() => { fetch(`${base}/data/graph.json`).then((r) => r.json()).then(setData); }, [base]);
  useEffect(() => { const back = () => { const v = read(start); setView(v); setTwo(!!v.from); }; addEventListener('popstate', back); return () => removeEventListener('popstate', back); }, [start]);
  useEffect(() => { const el = stage.current; if (!el) return; const o = new ResizeObserver(() => setWidth(el.clientWidth)); o.observe(el); return () => o.disconnect(); }, [data, two]);

  const web = useMemo<Tie[][]>(() => (data ? ties(data) : []), [data]);
  const said = useMemo(() => (data ? named(data) : []), [data]);
  const index = useMemo(() => new Map(data?.nodes.map((n, i) => [n.id, i])), [data]);
  const me = index.get(view.of) ?? index.get(start) ?? 0;

  const go = (v: Partial<View>) => {
    const next = { ...view, ...v }, q = new URLSearchParams();
    if (v.of) { next.from = ''; next.to = ''; q.set('of', v.of); setTwo(false); setTrail((t) => [...t.filter((x) => x !== view.of && x !== v.of), ...(view.of ? [view.of] : [])].slice(-6)); setAll(false); setHot(null); } else { next.of = ''; if (next.from) q.set('from', next.from); if (next.to) q.set('to', next.to); }
    history.pushState(null, '', `?${q}`); setView(next);
  };

  const { groups, hidden, total } = useMemo(() => {
    if (!data) return { groups: [], hidden: 0, total: 0 };
    const seen = new Set<number>(), mine = web[me].filter((t) => !off.includes(data.nodes[t.to].g)).filter((t) => !seen.has(t.to) && seen.add(t.to));
    const kept = all || mine.length <= CAP + 2 ? mine : [...mine].sort((a, b) => web[b.to].length - web[a.to].length).slice(0, CAP);
    const by = new Map<string, number[]>();
    for (const r of data.rels) for (const t of kept) if (t.rel === r) (by.get(relLabel(r)) ?? by.set(relLabel(r), []).get(relLabel(r))!).push(t.to);
    const more = said[me].filter((n) => !off.includes(data.nodes[n].g) && !seen.has(n)).sort((a, b) => web[b].length - web[a].length).slice(0, Math.max(0, FILL - kept.length));
    if (more.length) by.set('Linked in the articles', more);
    return { groups: [...by].map(([rel, l]) => ({ rel, list: l.sort((a, b) => a - b) })), hidden: mine.length - kept.length, total: mine.length };
  }, [data, web, said, me, off, all]);

  const wide = width >= 860 && !list;
  const { blocks, height } = useMemo(() => seat(groups, width), [groups, width]);
  const path = useMemo(() => (data && index.has(view.from) && index.has(view.to) && view.from !== view.to ? route(web, index.get(view.from)!, index.get(view.to)!) : null), [data, web, index, view]);

  if (!data) return <p className="g-wait" role="status">Drawing the web…</p>;
  const n = data.nodes[me], cx = width / 2, cy = height / 2, seats = blocks.flatMap((b) => b.seats), where = new Map(seats.map((s) => [s.n, s]));
  const friends = hot === null ? [] : web[hot].map((t) => where.get(t.to)).filter((s): s is Seat => !!s);

  return (
    <div className={`g${wide ? ' is-wide' : ''}`}>
      <div className="g-bar">
        <div className="g-mode" role="group" aria-label="What to look for">
          <button type="button" aria-pressed={!two} onClick={() => { setTwo(false); if (!view.of) go({ of: view.from || start }); }}>Around one entry</button>
          <button type="button" aria-pressed={two} onClick={() => { setTwo(true); if (!view.from) go({ from: view.of || start, to: '' }); }}>Between two entries</button>
        </div>
        {two ? <><Picker label="From" choices={data.nodes} value={view.from} onPick={(id) => go({ from: id })} placeholder="Any entry" /><Picker label="To" choices={data.nodes} value={view.to} onPick={(id) => go({ to: id })} placeholder="Any other entry" /></>
          : <Picker label="Put in the middle" choices={data.nodes} value={view.of} onPick={(id) => go({ of: id })} />}
        {!two && <fieldset className="g-kinds"><legend>Show</legend>{(Object.keys(GROUPS) as Group[]).map((g) => <label key={g}><input type="checkbox" checked={!off.includes(g)} onChange={() => setOff((o) => (o.includes(g) ? o.filter((x) => x !== g) : [...o, g]))} />{GROUPS[g][0]}</label>)}</fieldset>}
        {!two && <button type="button" className="g-list" aria-pressed={list} onClick={() => setList(!list)}>Show as a list</button>}
      </div>

      {two ? (
        <div className="g-route">
          {path && <ol>{path.map((s, i) => { const x = data.nodes[s.node]; return (
            <li key={x.id}>{s.rel && <span className="g-tie">{relLabel(s.rel)}</span>}<button type="button" onClick={() => go({ of: x.id })} data-k={x.id}><Face n={x} size={i === 0 || i === path.length - 1 ? 132 : 100} /><strong>{x.t}</strong><small>{x.k}{x.d && <><br />{x.d}</>}</small></button></li>
          ); })}</ol>}
          {path && <p className="g-count" role="status">{path.length - 1} {path.length === 2 ? 'step' : 'steps'}. The words between two entries describe the second as seen from the first.</p>}
          {!path && <p className="g-count" role="status">{view.from && view.to ? (view.from === view.to ? 'Choose two different entries.' : 'No chain of recorded links joins these two.') : 'Choose where to end.'}</p>}
          <p className="g-try">Try {pairs.filter(([a, b]) => index.has(a) && index.has(b)).map(([a, b], i) => <button key={a} type="button" onClick={() => go({ from: a, to: b })}>{i > 0 && ''}{data.nodes[index.get(a)!].t} to {data.nodes[index.get(b)!].t}</button>)}</p>
        </div>
      ) : (
        <>
          <div className="g-stage" ref={stage} style={wide ? { height } : undefined} key={n.id}>
            {wide && <svg className="g-lines" width={width} height={height} aria-hidden="true">
              {seats.map((s) => <path key={s.n} data-age={data.nodes[s.n].a} className={hot === s.n ? 'is-hot' : hot !== null ? 'is-dim' : ''} d={`M${cx} ${cy}C${(cx + s.x) / 2} ${cy} ${(cx + s.x) / 2} ${s.y} ${s.x} ${s.y}`} />)}
              {hot !== null && where.get(hot) && friends.map((f) => { const h = where.get(hot)!; return <path key={`f${f.n}`} className="is-friend" d={`M${h.x} ${h.y}Q${cx} ${(h.y + f.y) / 2} ${f.x} ${f.y}`} />; })}
            </svg>}
            <div className="g-centre" style={wide ? { left: cx, top: cy } : undefined}>
              <Face n={n} size={wide ? 168 : 112} />
              <div><h2>{n.t}</h2><p>{n.k}{n.d && <><br />{n.d}</>}</p><a href={n.p}>Read the article</a></div>
            </div>
            {blocks.map((b, i) => (
              <section key={`${b.rel}${i}`} className={b.left ? 'is-left' : ''} aria-label={b.rel}>
                <h3 style={wide ? { left: b.x, top: b.y } : undefined}>{b.rel}</h3>
                <ul>{b.seats.map((s) => { const x = data.nodes[s.n]; return (
                  <li key={x.id} style={wide ? { left: s.x, top: s.y, '--fx': `${cx - s.x}px`, '--fy': `${cy - s.y}px` } as CSSProperties : undefined} className={friends.some((f) => f.n === s.n) ? 'is-friend' : ''}>
                    <button type="button" onClick={() => { go({ of: x.id }); if (say.current) say.current.textContent = `${x.t} is now in the middle.`; }} onPointerEnter={() => setHot(s.n)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(s.n)} onBlur={() => setHot(null)}>
                      <Face n={x} size={42} /><span><strong>{x.t}</strong><small>{x.d || x.k}</small></span>
                    </button>
                  </li>
                ); })}</ul>
              </section>
            ))}
          </div>
          <div className="g-foot">
            <p className="g-count">{total} recorded {total === 1 ? 'connection' : 'connections'}{hidden > 0 && <>, the {CAP} best connected shown. <button type="button" onClick={() => setAll(true)}>Show all {total}</button></>}{all && total > CAP + 2 && <>. <button type="button" onClick={() => setAll(false)}>Show fewer</button></>}</p>
            {trail.length > 0 && <p className="g-trail">You came by {trail.map((t) => { const x = index.get(t); return x === undefined ? null : <button key={t} type="button" onClick={() => go({ of: t })}>{data.nodes[x].t}</button>; })}</p>}
          </div>
          <p className="sr" role="status" ref={say} />
        </>
      )}
    </div>
  );
}
