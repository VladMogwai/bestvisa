import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixPage, isJapan } from '../src/data/bestvisa/fixes.js';

test('removes result guarantee, keeps title/description', () => {
  const p = fixPage({
    path: '/uslugi/viza-v-ssha/', title: 'с гарантией результата', description: 'с гарантией результата', h1: 'X',
    sections: [{ kind: 'guarantees', items: ['<strong>Гарантия результата</strong> — профессиональная подготовка документов обеспечивает одобрение более 98% заявлений.'] }],
  });
  assert.equal(p.title, 'с гарантией результата');
  assert.equal(p.description, 'с гарантией результата');
  assert.equal(p.sections[0].items[0], '<strong>Профессиональная подготовка</strong> — профессиональная подготовка документов снижает риск отказа.');
});

test('removes "с гарантией результата" from body text', () => {
  const p = fixPage({ path: '/x/', sections: [{ kind: 'info', html: 'по договору с гарантией результата.' }] });
  assert.equal(p.sections[0].html, 'по договору.');
});

test('keeps 98% on Japan', () => {
  const s = '— обеспечивает одобрение более 98% заявлений. 98% одобрений';
  assert.equal(fixPage({ path: '/uslugi/viza-v-yaponiyu/', sections: [{ kind: 'info', html: s }] }).sections[0].html, s);
  assert.equal(isJapan('/uslugi/viza-v-yaponiyu/turisticheskaya/'), true);
});

test('98% heading elsewhere becomes neutral', () => {
  const p = fixPage({ path: '/', sections: [{ kind: 'raw', html: '<h3>98% одобрений</h3>' }] });
  assert.equal(p.sections[0].html, '<h3>Высокий процент одобрений</h3>');
});

test('УФМС, Schengen count, callback', () => {
  const p = fixPage({ path: '/x/', sections: [{ kind: 'info', html: 'Подача в УФМС. 27 стран Шенгена. В течение 15 минут.' }] });
  assert.match(p.sections[0].html, /^Подача в МВД\. 29 стран Шенгена\. В течение <span class="placeholder">нужен ответ владельца: время перезвона<\/span>\.$/);
});

test('does not touch data keys', () => {
  const p = fixPage({ path: '/x/', sections: [{ kind: 'info', href: '/ufms-27-stran/', html: '' }] });
  assert.equal(p.sections[0].href, '/ufms-27-stran/');
});

test('does not mutate input', () => {
  const orig = { path: '/x/', sections: [{ kind: 'info', html: 'УФМС' }] };
  fixPage(orig);
  assert.equal(orig.sections[0].html, 'УФМС');
});

test('Schengen count when the number follows the word', () => {
  const p = fixPage({ path: '/x/', sections: [{ kind: 'info', html: 'В Шенгенскую зону входят 27 стран.' }] });
  assert.equal(p.sections[0].html, 'В Шенгенскую зону входят 29 стран.');
});
