import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.PUBLIC_SITE === 'bestvisa' ? 'https://bestvisa.ru' : 'https://visabest.pro',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
});
