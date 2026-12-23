/**
 * The one projection used by every map: Lambert conformal conic, parallels 12N and 32N,
 * centred on 22N 79E. World units run 0..1000 across; one unit is 4.3 km.
 * Keep in step with tools/map/proj.py, which cut the base map.
 */
const rad = Math.PI / 180;
const R = 6371, LAT0 = 22 * rad, LON0 = 79 * rad, P1 = 12 * rad, P2 = 32 * rad;
const XMIN = -2150, XMAX = 2150, YMIN = -2030, YMAX = 2120;
const K = 1000 / (XMAX - XMIN);
export const MAP_W = 1000;
export const MAP_H = (YMAX - YMIN) * K;
export const KM_PER_UNIT = 1 / K;

const t = (lat: number) => Math.tan(Math.PI / 4 + lat / 2);
const n = Math.log(Math.cos(P1) / Math.cos(P2)) / Math.log(t(P2) / t(P1));
const F = (Math.cos(P1) * t(P1) ** n) / n;
const rho0 = (R * F) / t(LAT0) ** n;

export function project(lon: number, lat: number): [number, number] {
  const rho = (R * F) / t(lat * rad) ** n;
  const th = n * (lon * rad - LON0);
  return [(rho * Math.sin(th) - XMIN) * K, (YMAX - rho0 + rho * Math.cos(th)) * K];
}
export function unproject(x: number, y: number): [number, number] {
  const u = x / K + XMIN, v = YMAX - y / K;
  const rho = Math.hypot(u, rho0 - v), th = Math.atan2(u, rho0 - v);
  return [(th / n + LON0) / rad, (2 * Math.atan(((R * F) / rho) ** (1 / n)) - Math.PI / 2) / rad];
}
