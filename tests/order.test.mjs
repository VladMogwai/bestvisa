import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orderSections } from '../src/data/bestvisa/order.js';

const k = (...kinds) => kinds.map((kind) => ({ kind }));

test('buying order', () => {
  const out = orderSections(k('faq', 'info', 'finalCta', 'steps', 'guarantees', 'pricing', 'socialProof', 'slot', 'refusal'));
  assert.deepEqual(out.map((s) => s.kind), ['pricing', 'slot', 'refusal', 'steps', 'socialProof', 'guarantees', 'finalCta', 'info', 'faq']);
});

test('stable within a rank', () => {
  const a = { kind: 'info', id: 'a' }, b = { kind: 'info', id: 'b' };
  assert.deepEqual(orderSections([a, { kind: 'pricing' }, b]).filter((s) => s.kind === 'info').map((s) => s.id), ['a', 'b']);
});

test('unknown kinds kept', () => {
  assert.ok(orderSections(k('x', 'faq')).some((s) => s.kind === 'x'));
});

test('does not mutate input', () => {
  const input = k('faq', 'pricing');
  orderSections(input);
  assert.deepEqual(input.map((s) => s.kind), ['faq', 'pricing']);
});
