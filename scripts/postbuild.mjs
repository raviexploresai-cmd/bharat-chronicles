/** Runs after `astro build`: makes the search index and checks the limits of the free hosting plan. */
import { readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import * as pagefind from 'pagefind';

const { index } = await pagefind.createIndex({ forceLanguage: undefined });
const { page_count, errors } = await index.addDirectory({ path: 'dist' });
if (errors.length) throw new Error(errors.join('\n'));
await index.writeFiles({ outputPath: 'dist/pagefind' });
await pagefind.close();
// the ready-made widgets are not used
for (const f of readdirSync('dist/pagefind')) if (/^pagefind-(ui|modular-ui|component-ui)/.test(f)) rmSync(join('dist/pagefind', f));

let files = 0, bytes = 0, biggest = ['', 0];
(function walk(dir) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else { const s = statSync(p).size; files++; bytes += s; if (s > biggest[1]) biggest = [p, s]; }
  }
})('dist');
const mb = (n) => `${(n / 1048576).toFixed(1)} MB`;
console.log(`search index: ${page_count} pages\nsite: ${files.toLocaleString('en-GB')} files, ${mb(bytes)}, largest ${biggest[0]} (${mb(biggest[1])})`);
if (files > 20000) throw new Error('Cloudflare Pages Free allows 20,000 files');
if (biggest[1] > 25 * 1048576) throw new Error('Cloudflare Pages allows 25 MiB per file');
