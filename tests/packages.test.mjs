import { test } from 'node:test';
import assert from 'node:assert/strict';
import { packagePlan } from '../src/data/bestvisa/packages.js';

const tabs = [
  { name: 'B', total: '30 000 ₽', rows: ['a', 'b', 'подаём за вас', 'оплачиваем сборы'] },
  { name: 'A', total: '9 900 ₽', rows: ['a', 'b', 'запись на подачу'] },
  { name: 'C', total: '43 000 ₽', rows: ['a', 'b', 'подаём за вас', 'оплачиваем сборы', 'курьер'] },
];

test('common items once, tiers by price, each tier lists only what it adds', () => {
  const p = packagePlan(tabs);
  assert.deepEqual(p.common, ['a', 'b']);
  assert.deepEqual(p.tiers.map((t) => t.name), ['A', 'B', 'C']);
  assert.deepEqual(p.tiers[0].extra, ['запись на подачу']);
  assert.deepEqual(p.tiers[1].extra, ['подаём за вас', 'оплачиваем сборы']);
  assert.deepEqual(p.tiers[2].extra, ['подаём за вас', 'оплачиваем сборы', 'курьер']);
});

test('single package: everything is common, nothing extra', () => {
  const p = packagePlan([{ name: 'A', total: '5 000 ₽', rows: ['a', 'b'] }]);
  assert.deepEqual(p.common, ['a', 'b']);
  assert.deepEqual(p.tiers[0].extra, []);
});

test('does not mutate input', () => {
  const copy = JSON.parse(JSON.stringify(tabs));
  packagePlan(tabs);
  assert.deepEqual(tabs, copy);
});
