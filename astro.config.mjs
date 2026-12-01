// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://kashyap.dino.icu',
  // Served by GitHub Pages as a project site at kashyap.dino.icu/blog/
  base: '/blog',
  integrations: [mdx(), sitemap()],
});