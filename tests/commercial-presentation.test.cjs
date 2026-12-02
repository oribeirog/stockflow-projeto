const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { transpileModule, ModuleKind } = require('typescript');
const { runInNewContext } = require('node:vm');
const api = {};
runInNewContext(
  transpileModule(readFileSync('src/app/shared/ui/commercial-presentation.ts', 'utf8'), {
    compilerOptions: { module: ModuleKind.CommonJS },
  }).outputText,
  { exports: api },
);
test('Commercial presentation preserves ISO data and renders known statuses without new classifications', () => {
  const original = '2026-11-27';
  assert.equal(api.commercialDate(original), '27/11/2026');
  assert.equal(original, '2026-11-27');
  assert.equal(api.commercialDate('2026-11-27T12:00:00Z'), '2026-11-27T12:00:00Z');
  assert.equal(api.commercialDate(''), '');
  assert.equal(api.statusPresentation('VENCIDO').label, 'Vencida');
  assert.equal(api.statusPresentation('VENCIDO').tone, 'error');
  assert.equal(api.statusPresentation('PARCIALMENTE_PAGO').label, 'Parcialmente paga');
  assert.equal(api.statusPresentation('CONFIRMADO').tone, 'success');
  assert.equal(api.statusPresentation('OUTRO_ESTADO').label, 'OUTRO_ESTADO');
  assert.equal(api.statusPresentation('OUTRO_ESTADO').tone, 'neutral');
  assert.equal(api.statusPresentation('toString').label, 'toString');
});
