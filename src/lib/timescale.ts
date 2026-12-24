/**
 * The slider of the Time Machine. Years are not spaced evenly: each age gets room in proportion to how much changes on
 * the map, so that the Mughal century is not a hair's breadth beside the Indus millennium. Positions run from 0 to 1000.
 */
export const STOPS: [number, number][] = [
  [-10000, 0], [-7000, 28], [-3300, 80], [-1900, 165], [-600, 255], [-185, 360], [300, 460], [600, 525], [1200, 655], [1526, 760], [1757, 862], [1858, 925], [1950, 1000],
];
export const FIRST = STOPS[0][0], LAST = STOPS.at(-1)![0];
const span = <T extends 0 | 1>(v: number, i: T) => { let k = 1; while (k < STOPS.length - 1 && STOPS[k][i] < v) k++; return [STOPS[k - 1], STOPS[k]] as const; };
export function toYear(t: number): number {
  const [a, b] = span(t, 1);
  const y = Math.round(a[0] + ((t - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
  return y === 0 ? 1 : y;
}
export function toPos(y: number): number {
  const v = Math.min(Math.max(y, FIRST), LAST), [a, b] = span(v, 0);
  return a[1] + ((v - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
}
/** One step of the arrow keys, skipping the year 0 that never was. */
export const step = (y: number, by: number) => { const n = Math.min(Math.max(y + by, FIRST), LAST); return n === 0 ? Math.sign(by) || 1 : (y < 0) !== (n < 0) && Math.abs(by) > 1 ? n || 1 : n; };
