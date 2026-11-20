// Reads pages of the last build (dist/). Build with `npm run build:preview:bestvisa` before the build tests.
import { readFileSync, existsSync } from 'node:fs';
import * as cheerio from 'cheerio';

export function raw(path) {
  const dir = `dist${path}`;
  const file = path.endsWith('/') ? `${dir}index.html` : existsSync(`${dir}.html`) ? `${dir}.html` : `${dir}/index.html`;
  return readFileSync(file, 'utf8');
}
export const load = (path) => cheerio.load(raw(path));
