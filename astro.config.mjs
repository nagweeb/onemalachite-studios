// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/**
 * Where the site lives. Used for canonical URLs, Open Graph images and the sitemap.
 * - SITE_URL:  the domain, e.g. https://www.onemalachite.com once this design goes live there
 * - BASE_PATH: '/' on a domain of its own, or '/repo-name' when served from a sub-folder
 *              such as https://nagweeb.github.io/onemalachite-studios/
 * The GitHub Pages workflow (.github/workflows/deploy.yml) sets both for the demo.
 * INDEXABLE=true lifts the noindex that keeps the demo from competing with onemalachite.com.
 */
const SITE_URL = process.env.SITE_URL || 'https://www.onemalachite.com';
const BASE_PATH = process.env.BASE_PATH || '/';

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  output: 'static',
  // OUT_DIR lets a test build (for example one wired to a mock form endpoint) sit beside the real one
  outDir: process.env.OUT_DIR || './dist',
  trailingSlash: 'ignore',
  // Old addresses that people may still have. Astro does not add the base to the destination by itself.
  redirects: { '/web-design': `${BASE_PATH.replace(/\/$/, '')}/` },
  // One entry per page (the base path is otherwise listed with and without its trailing slash), and no 404
  integrations: [sitemap({ filter: (page) => page.endsWith('/') && !page.includes('/404') })],
  image: {
    breakpoints: [480, 768, 1080, 1440, 1920],
  },
  build: {
    inlineStylesheets: 'auto',
  },
  vite: {
    css: { postcss: { plugins: [] } },
  },
});
