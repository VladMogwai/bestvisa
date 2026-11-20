import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { sloganFor, FALLBACK } from '../src/data/bestvisa/slogans.js';

const pages = readdirSync('src/data/pages').map((f) => JSON.parse(readFileSync('src/data/pages/' + f, 'utf8')));
const heroPages = pages.filter((p) => p.path === '/' || !p.sections.some((s) => ['list', 'articleHero'].includes(s.kind)) && p.path !== '/uslugi/');

test('every page with a first screen has its own slogan', () => {
  for (const p of heroPages) assert.notEqual(sloganFor(p), FALLBACK, p.path);
});

test('no two pages share a slogan', () => {
  const seen = new Map();
  for (const p of heroPages) {
    const s = sloganFor(p);
    assert.ok(!seen.has(s), `"${s}" on ${p.path} and ${seen.get(s)}`);
    seen.set(s, p.path);
  }
});

test('slogans make no forbidden promises', () => {
  for (const p of heroPages) assert.doesNotMatch(sloganFor(p), /гарант|100%|без отказ/i, p.path);
});

test('country pages name their country', () => {
  assert.equal(sloganFor({ path: '/uslugi/viza-v-italiyu/', h1: 'Виза в Италию' }), 'Сделаем визу в Италию за вас');
  assert.equal(sloganFor({ path: '/uslugi/viza-na-kipr/', h1: 'Виза на Кипр' }), 'Сделаем визу на Кипр за вас');
});
