import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attribution } from '../src/scripts/attribution.js';

test('attribution', () => {
  assert.deepEqual(attribution('bestvisa'), { site: 'bestvisa.ru', channel: 'form' });
  assert.deepEqual(attribution('visabest'), {});
  assert.deepEqual(attribution(undefined), {});
});
