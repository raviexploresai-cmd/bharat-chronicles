/** Year formatting. Years are integers; negative numbers are BCE. There is no year 0. */
export function year(y: number, circa = false): string {
  const c = circa ? 'c. ' : '';
  if (y <= -10000) return `${c}${group(-y)} BCE`;
  return y < 0 ? `${c}${group(-y)} BCE` : `${c}${y} CE`;
}
export function range(a?: number, b?: number, circa = false): string {
  if (a === undefined && b === undefined) return '';
  if (a === undefined) return `until ${year(b!, circa)}`;
  if (b === undefined || a === b) return year(a, circa);
  const c = circa ? 'c. ' : '';
  if (a < 0 && b < 0) return `${c}${group(-a)}–${group(-b)} BCE`;
  if (a > 0 && b > 0) return `${c}${a}–${b} CE`;
  return `${c}${group(-a)} BCE – ${b} CE`;
}
const group = (n: number) => (n >= 10000 ? n.toLocaleString('en-GB') : String(n));
/** ISO 8601 for structured data (year 1 BCE = 0000). */
export function iso(y: number): string {
  return y > 0 ? String(y).padStart(4, '0') : `-${String(-y - 1).padStart(6, '0')}`;
}
