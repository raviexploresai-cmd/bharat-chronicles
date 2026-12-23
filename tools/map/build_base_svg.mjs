/** Writes public/atlas/base.svg, the shared symbol sheet that the small maps reference with <use>. */
import { readFileSync, writeFileSync } from 'node:fs';
const b = JSON.parse(readFileSync('public/atlas/base.json', 'utf8'));
const path = (id, d) => `<path id="${id}" d="${d}"/>`;
const rivers = (r) => b.rivers.filter((x) => x.r === r).map((x) => x.d).join('');
writeFileSync('public/atlas/base.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b.w} ${b.h}">${path('land', b.land)}${path('lakes', b.lakes)}${[1, 2, 3].map((r) => path(`r${r}`, rivers(r))).join('')}</svg>\n`);
console.log('public/atlas/base.svg written');
