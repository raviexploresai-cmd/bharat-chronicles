import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { SITE } from './site.config.mjs';

export default defineConfig({
  site: SITE.url,
  output: 'static',
  trailingSlash: 'always',
  // 'jsx' strips the spaces between inline elements, which running text needs
  compressHTML: true,
  build: { format: 'directory', inlineStylesheets: 'never' },
  integrations: [react(), sitemap({ filter: (page) => !page.includes('/404') })],
  vite: { build: { cssTarget: ['chrome111', 'safari16.4', 'firefox121'], chunkSizeWarningLimit: 900 } },
});
