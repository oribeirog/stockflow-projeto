const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { transpileModule, ModuleKind } = require('typescript');
const { runInNewContext } = require('node:vm');
const api = {};
runInNewContext(
  transpileModule(readFileSync('src/app/shared/ui/receipt-presentation.ts', 'utf8'), {
    compilerOptions: { module: ModuleKind.CommonJS },
  }).outputText,
  { exports: api },
);
test('Receipt facet distinguishes money received from settlement by abatimentos without changing official values', () => {
  for (const [received, abatements, balance, label] of [
    [0, 0, 100, 'A receber'],
    [30, 0, 70, 'Parcialmente recebido'],
    [100, 0, 0, 'Recebido'],
    [0, 100, 0, 'Sem recebimento'],
    [30, 70, 0, 'Parcialmente recebido'],
  ]) {
    const p = Object.freeze({
      valorOriginalCentavos: 100,
      recebimentosCentavos: received,
      abatimentosCentavos: abatements,
      saldoCentavos: balance,
    });
    const before = JSON.stringify(p),
      r = api.receiptPresentation(p);
    assert.equal(r.label, label);
    assert.equal(JSON.stringify(p), before);
    if (abatements && balance === 0) assert.match(r.explanation, /abatimentos/);
  }
});
