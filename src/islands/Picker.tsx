/** A search box that offers matching entries as you type. Arrow keys move, Enter chooses. */
import { useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface Choice { id: string; t: string; k: string; d: string }
interface Props { label: string; choices: Choice[]; value: string; onPick: (id: string) => void; placeholder?: string }

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export default function Picker({ label, choices, value, onPick, placeholder }: Props) {
  const id = useId(), box = useRef<HTMLInputElement>(null);
  const [text, setText] = useState<string | null>(null), [at, setAt] = useState(0);
  const now = choices.find((c) => c.id === value)?.t ?? '';
  const found = useMemo(() => {
    const q = plain(text ?? '').trim();
    if (!q) return [];
    const score = (t: string) => { const p = plain(t); return p.startsWith(q) ? 0 : p.includes(` ${q}`) ? 1 : p.includes(q) ? 2 : 9; };
    return choices.map((c) => ({ c, n: score(c.t) })).filter((x) => x.n < 9).sort((a, b) => a.n - b.n || a.c.t.length - b.c.t.length).slice(0, 8).map((x) => x.c);
  }, [text, choices]);
  const open = text !== null && found.length > 0;
  const pick = (c: Choice) => { onPick(c.id); setText(null); setAt(0); };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { setText(null); return; }
    if (!open) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setAt((i) => (i + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length); }
    if (e.key === 'Enter') { e.preventDefault(); pick(found[at] ?? found[0]); }
  };
  return (
    <div className="pick">
      <label htmlFor={id}>{label}</label>
      <input ref={box} id={id} type="text" role="combobox" autoComplete="off" spellCheck={false} aria-expanded={open} aria-controls={`${id}-l`} aria-autocomplete="list" aria-activedescendant={open ? `${id}-${at}` : undefined}
        placeholder={placeholder} value={text ?? now} onFocus={(e) => e.target.select()} onChange={(e) => { setText(e.target.value); setAt(0); }} onKeyDown={key} onBlur={() => setText(null)} />
      <ul id={`${id}-l`} role="listbox" aria-label={label} hidden={!open}>
        {found.map((c, i) => (
          <li key={c.id} id={`${id}-${i}`} role="option" aria-selected={i === at} onPointerDown={(e) => { e.preventDefault(); pick(c); }} onPointerEnter={() => setAt(i)}><b>{c.t}</b><small>{c.k}{c.d && `, ${c.d}`}</small></li>
        ))}
      </ul>
    </div>
  );
}
