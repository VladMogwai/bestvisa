import { test } from 'node:test';
import assert from 'node:assert/strict';
import { packageTable } from '../src/data/bestvisa/packages.js';

const tabs = [
  { name: 'B', total: '30 000 ₽', rows: ['a', 'b', 'подаём за вас', 'оплачиваем сборы'] },
  { name: 'A', total: '9 900 ₽', rows: ['a', 'b', 'запись на подачу'] },
  { name: 'C', total: '43 000 ₽', rows: ['a', 'b', 'подаём за вас', 'оплачиваем сборы', 'курьер'] },
];

test('columns by price, every item once, checks where the package has it', () => {
  const t = packageTable(tabs);
  assert.deepEqual(t.cols.map((c) => c.name), ['A', 'B', 'C']);
  assert.deepEqual(t.rows.map((r) => r.label), ['a', 'b', 'запись на подачу', 'подаём за вас', 'оплачиваем сборы', 'курьер']);
  assert.deepEqual(t.rows.find((r) => r.label === 'a').has, [true, true, true]);
  assert.deepEqual(t.rows.find((r) => r.label === 'подаём за вас').has, [false, true, true]);
  assert.deepEqual(t.rows.find((r) => r.label === 'курьер').has, [false, false, true]);
});

test('does not mutate input', () => {
  const copy = JSON.parse(JSON.stringify(tabs));
  packageTable(tabs);
  assert.deepEqual(tabs, copy);
});

test('"fees paid separately" and "we pay all fees" become one row with a value per package', () => {
  const t = packageTable([
    { name: 'A', total: '9 900 ₽', rows: ['a', 'Сборы оплачиваются дополнительно'] },
    { name: 'B', total: '30 000 ₽', rows: ['a', 'Оплачиваем все сборы'] },
  ]);
  const fees = t.rows.filter((r) => /сбор/i.test(r.label));
  assert.equal(fees.length, 1);
  assert.equal(fees[0].label, 'Консульский и сервисный сборы');
  assert.deepEqual(fees[0].has, ['отдельно', true]);
});
