// Checks the bestvisa build in dist/. Run: npm run build:preview:bestvisa && node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { raw, load } from './helpers.mjs';

const PAGES = ['/', '/uslugi/viza-v-yaponiyu/', '/uslugi/zagran-passport-srochno/'];

test('bestvisa canonical and one head', () => {
  for (const p of PAGES) {
    assert.equal((raw(p).match(/<head[\s>]/g) || []).length, 1, p);
    const $ = load(p);
    assert.equal($('link[rel=canonical]').attr('href'), 'https://bestvisa.ru' + p);
    assert.equal($('html').attr('data-site'), 'bestvisa');
  }
});

test('bestvisa deploy files', () => {
  assert.ok(existsSync('dist/yandex_04c278c599b8d464.html'));
  assert.ok(!existsSync('dist/yandex_ea349d79a1c50b42.html'));
});

test('bestvisa htaccess redirects to bestvisa.ru only', () => {
  const h = readFileSync('deploy/bestvisa/.htaccess', 'utf8');
  assert.match(h, /https:\/\/bestvisa\.ru%\{REQUEST_URI\}/);
  assert.doesNotMatch(h, /visabest\.pro/);
});
