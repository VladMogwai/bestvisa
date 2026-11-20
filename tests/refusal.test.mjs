import { test } from 'node:test';
import assert from 'node:assert/strict';
import { refusalGroup, refusalRows } from '../src/data/bestvisa/refusal.js';

test('groups', () => {
  assert.equal(refusalGroup('/uslugi/viza-v-yaponiyu/'), 'japan');
  assert.equal(refusalGroup('/uslugi/viza-v-tailand/'), 'thailand');
  assert.equal(refusalGroup('/uslugi/viza-v-ssha/moskva/'), 'strict');
  assert.equal(refusalGroup('/uslugi/viza-vo-francziyu/'), 'strict');
  assert.equal(refusalGroup('/uslugi/shengenskaya-zona/'), 'strict');
  assert.equal(refusalGroup('/uslugi/viza-v-kitay/'), 'other');
  assert.equal(refusalGroup('/uslugi/zagran-passport-srochno/'), null);
  assert.equal(refusalGroup('/'), null);
});

test('other gets only the common row, no claims', () => {
  const rows = refusalRows('other');
  assert.equal(rows.length, 1);
  assert.doesNotMatch(JSON.stringify(rows), /98%|не было отказов/);
});

test('own row first, then common', () => {
  const rows = refusalRows('japan');
  assert.deepEqual(rows.map((r) => r.title), ['Япония', 'Любая страна']);
});

test('all = 4 rows', () => assert.equal(refusalRows('all').length, 4));
