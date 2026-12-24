/** Serves dist/ the way Cloudflare Pages does: with the headers of _headers, the rules of _redirects and 404.html. */
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { createGzip } from 'node:zlib';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm' };
const ZIP = /html|javascript|css|json|svg|xml|text|wasm/;

export function headerRules(text) {
  const rules = []; let now;
  for (const line of text.split('\n')) { if (!line.trim() || line.startsWith('#')) continue; if (/^\s/.test(line)) { const i = line.indexOf(':'); now[1].push([line.slice(0, i).trim(), line.slice(i + 1).trim()]); } else rules.push((now = [new RegExp(`^${line.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`), []])); }
  return rules;
}
export function serve(dir = 'dist', port = 0) {
  const headers = headerRules(readFileSync(join(dir, '_headers'), 'utf8'));
  const redirects = readFileSync(join(dir, '_redirects'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.trim().split(/\s+/));
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    for (const [from, to, code] of redirects) { const star = from.endsWith('*'); if (star ? path.startsWith(from.slice(0, -1)) : path === from) { res.writeHead(Number(code), { Location: to.replace(':splat', star ? path.slice(from.length - 1) : '') }); return res.end(); } }
    let file = join(dir, normalize(path)), code = 200;
    if (existsSync(file) && statSync(file).isDirectory()) { if (!path.endsWith('/')) { res.writeHead(308, { Location: `${path}/` }); return res.end(); } file = join(file, 'index.html'); }
    if (!existsSync(file) || /_headers$|_redirects$/.test(file)) { file = join(dir, '404.html'); code = 404; }
    const type = TYPES[extname(file)] ?? 'application/octet-stream', out = { 'Content-Type': type };
    for (const [re, list] of headers) if (re.test(path)) for (const [k, v] of list) out[k] = v;
    const zip = ZIP.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '');
    if (zip) out['Content-Encoding'] = 'gzip'; else out['Content-Length'] = statSync(file).size;
    res.writeHead(code, out);
    if (zip) createReadStream(file).pipe(createGzip({ level: 6 })).pipe(res); else createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })));
}
if (process.argv[1]?.endsWith('server.mjs')) console.log((await serve('dist', Number(process.argv[2] ?? 4321))).url);
