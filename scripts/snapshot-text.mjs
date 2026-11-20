// Visible-text snapshot of the built site, to prove a change did not alter another site's pages.
// Usage: node scripts/snapshot-text.mjs <out.json> [--compare <old.json>]
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import * as cheerio from 'cheerio';

const [out, flag, old] = process.argv.slice(2);
const files = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));

const snap = {};
for (const f of files('dist').filter((f) => f.endsWith('.html')).sort()) {
  const $ = cheerio.load(readFileSync(f, 'utf8'));
  $('script, style').remove();
  snap[f] = {
    title: $('title').text(),
    description: $('meta[name=description]').attr('content') || '',
    canonical: $('link[rel=canonical]').attr('href') || '',
    bodyText: $('body').text().replace(/\s+/g, ' ').trim(),
  };
}
writeFileSync(out, JSON.stringify(snap, null, 1));
console.log(`snapshot: ${Object.keys(snap).length} pages → ${out}`);

if (flag === '--compare') {
  const before = JSON.parse(readFileSync(old, 'utf8'));
  const keys = new Set([...Object.keys(before), ...Object.keys(snap)]);
  const diff = [...keys].filter((k) => JSON.stringify(before[k]) !== JSON.stringify(snap[k]));
  for (const k of diff) console.log(`  differs: ${k}`);
  console.log(diff.length ? `${diff.length} pages differ` : 'no differences');
  process.exitCode = diff.length ? 1 : 0;
}
