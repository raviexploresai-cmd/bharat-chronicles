/** The Indian Ocean map of the opening page: coasts from Natural Earth, lanes between ports named in the sources. */
import { readFileSync } from 'node:fs';
const o = JSON.parse(readFileSync('public/atlas/ocean.json', 'utf8')) as { w: number; h: number; lon0: number; lat1: number; kx: number; ky: number; land: string };
export const OCEAN = { w: o.w, h: Math.round(o.h), land: o.land };
export const sea = (lat: number, lon: number): [number, number] => [Math.round((lon - o.lon0) * o.kx * 10) / 10, Math.round((o.lat1 - lat) * o.ky * 10) / 10];
export const PORTS: [string, number, number, ('l' | 'r' | 't' | 'b')?][] = [
  ['Berenike', 23.9, 35.5, 't'], ['Aden', 12.8, 45.0, 'b'], ['Siraf', 27.7, 52.3, 't'], ['Hormuz', 27.1, 56.5, 'r'], ['Barygaza', 21.7, 73.0, 'r'], ['Calicut', 11.3, 75.8, 'r'], ['Muziris', 10.2, 76.2, 'l'],
  ['Nagapattinam', 10.8, 79.8, 'r'], ['Tamralipti', 22.3, 87.9, 'r'], ['Galle', 6.0, 80.2, 'b'], ['Palembang', -3.0, 104.8, 'b'], ['Malacca', 2.2, 102.3, 'r'], ['Guangzhou', 23.1, 113.3, 't'], ['Kilwa', -9.0, 39.5, 'l'], ['Mogadishu', 2.0, 45.3, 'l'],
];
const LANES: [number, number][][] = [
  [[23.9, 35.5], [18, 39.6], [13, 42.8], [12.4, 45], [13.6, 53], [13.4, 63], [10.2, 76.2]],
  [[12.4, 45], [15, 54], [19, 64], [21.7, 73.0]],
  [[27.7, 52.3], [26.2, 55.8], [25, 59], [22.5, 66], [19, 72], [11.3, 75.8]],
  [[10.2, 76.2], [7.4, 77.4], [5.7, 80.2], [6.4, 88], [6, 95], [2.8, 101], [2.2, 102.3], [1.2, 104], [4, 107], [14, 111.6], [21.6, 113.8]],
  [[10.8, 79.8], [8.6, 88], [6.2, 95], [3, 100.8], [0.6, 104.4], [-2.2, 105.4], [-3, 104.8]],
  [[22.3, 87.9], [18, 88.4], [11, 90.6], [6.4, 95]],
  [[-9, 39.5], [-3, 41.6], [2, 45.8], [9, 53], [16, 63], [21.7, 73.0]],
];
export const lanes = LANES.map((l) => {
  const p = l.map(([a, b]) => sea(a, b)), at = (i: number) => p[Math.min(Math.max(i, 0), p.length - 1)];
  let d = `M${p[0].join(' ')}`;
  for (let i = 0; i < p.length - 1; i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, ...c].map((n) => Math.round(n * 10) / 10).join(' ')}`; }
  return d;
});
