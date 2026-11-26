import { defineConfig } from 'astro/config';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const IS_BESTVISA = process.env.PUBLIC_SITE === 'bestvisa';

// bestvisa's own files (voice, dawn video, city photos, mockups) live in deploy/bestvisa and are copied into the build by
// scripts/postbuild.mjs; in `astro dev` this serves them too, so local previews show the same page as the build
const TYPES = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml' };
const bestvisaFiles = {
  name: 'bestvisa-deploy-files',
  configureServer(server) {
    const root = join(process.cwd(), 'deploy/bestvisa');
    server.middlewares.use((req, res, next) => {
      const path = normalize(decodeURIComponent((req.url || '').split('?')[0]));
      if (!/^\/(media|audio|_mockups)\//.test(path)) return next();
      const file = join(root, path.endsWith('/') ? path + 'index.html' : path);
      if (!file.startsWith(root)) return next();
      try {
        if (!statSync(file).isFile()) return next();
      } catch {
        return next();
      }
      res.setHeader('Content-Type', TYPES[extname(file)] || 'application/octet-stream');
      createReadStream(file).pipe(res);
    });
  },
};

export default defineConfig({
  site: IS_BESTVISA ? 'https://bestvisa.ru' : 'https://visabest.pro',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  // the Astro dev toolbar sits over the bottom of the phone screen in local previews
  devToolbar: { enabled: false },
  vite: { plugins: IS_BESTVISA ? [bestvisaFiles] : [] },
});
