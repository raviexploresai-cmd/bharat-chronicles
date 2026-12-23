/** Draws the icons and the picture shown when a page is shared. Run after changing the brand: node tools/brand/build.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { OPENINGS } from '../../src/lib/openings.ts';

const font = (p) => `data:font/woff2;base64,${readFileSync(`node_modules/${p}`).toString('base64')}`;
const assets = Object.values(JSON.parse(readFileSync('data/assets.json', 'utf8')));
const file = (id, w = 480) => { const a = assets.find((x) => x.id === id); return `data:image/webp;base64,${readFileSync(`public/assets/${a.folder}/${id}-${a.sizes.find((s) => s >= w) ?? a.sizes.at(-1)}.webp`).toString('base64')}`; };
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });

// The letter is turned into an outline, so that the icon needs no font.
const letter = 'M566 0V420H187V0H98V500H740V714H830V420H656V0Z'; // 𑀪 (bha) from Noto Sans Brahmi
const icon = (r) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${r}" fill="#121839"/><circle cx="32" cy="32" r="27" fill="none" stroke="#b48f45" stroke-width="1.6"/><path fill="#dcbf7e" transform="translate(32 32) scale(.043 -.043) translate(-464 -357)" d="${letter}"/></svg>`;
writeFileSync('public/favicon.svg', icon(14));
await sharp(Buffer.from(icon(14)), { density: 300 }).resize(32, 32).png().toFile('public/favicon-32.png');
for (const [n, s] of [['apple-touch-icon', 180], ['icon-192', 192], ['icon-512', 512]]) await sharp(Buffer.from(icon(0)), { density: 600 }).resize(s, s).png().toFile(`public/${n}.png`);

const doors = process.argv.slice(2).length ? process.argv.slice(2) : ['indus-age=priest-king', 'magadha-maurya=sarnath-lions', 'gupta-age=sarnath-buddha', 'regional-kingdoms=nataraja', 'mughal-age=taj-mahal'];
const list = doors.map((d) => d.split('='));
await page.setContent(`<style>@font-face{font-family:E;src:url(${font('@fontsource-variable/eczar/files/eczar-latin-wght-normal.woff2')});font-weight:400 800}@font-face{font-family:A;src:url(${font('@fontsource-variable/anek-latin/files/anek-latin-latin-standard-normal.woff2')});font-weight:100 800}
body{margin:0;width:1200px;height:630px;background:#121839;color:#f3ecdc;overflow:hidden;position:relative}h1{font:650 74px/1.02 E;margin:0;position:absolute;left:64px;top:56px}p{font:500 27px/1.35 A;margin:0;position:absolute;right:64px;top:70px;width:440px;color:#c9c6d8}.d{position:absolute;left:64px;right:64px;bottom:0;display:flex;gap:22px;align-items:end}.d div{flex:1;height:372px}.d img{width:100%;height:100%;object-fit:cover;display:block}</style>
<svg width="0" height="0" style="position:absolute"><defs>${list.map(([a]) => `<clipPath id="o-${a}" clipPathUnits="objectBoundingBox"><path transform="scale(.01 ${1 / 190})" d="${OPENINGS[a].d}"/></clipPath>`).join('')}</defs></svg>
<h1>Bharat<br>Chronicles</h1><p>The living history of the Indian subcontinent, from the first stone tools to 1947</p><div class="d">${list.map(([a, i]) => `<div style="clip-path:url(#o-${a})"><img src="${file(i)}"></div>`).join('')}</div>`);
await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 84 });
await browser.close();
